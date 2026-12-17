import { PostStatus } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { CACHE_KEYS, cacheDelete } from '../utils/cache';
import { toSlug } from '../utils/slug';
import { fetchFreshNewsCandidates, NewsCandidate, NewsTopic } from './newsSourceService';

const generatedArticleSchema = z.object({
  sourceUrl: z.string().url(),
  relevant: z.boolean(),
  title: z.string().min(5).max(180),
  excerpt: z.string().min(10).max(400),
  content: z.string().min(80),
  tags: z.array(z.string()).min(1).max(6),
  readingTime: z.number().int().min(1).max(20).default(4),
  affiliateId: z.string().uuid().nullable().optional(),
});

const geminiResponseSchema = z.object({
  articles: z.array(generatedArticleSchema),
});

export interface AiSyncOptions {
  authorId: string;
  topic?: NewsTopic;
  limit?: number;
  autoPublish?: boolean;
}

export interface AiSyncResult {
  scannedCount: number;
  createdCount: number;
  skippedCount: number;
  statusUsed: PostStatus;
  posts: Array<{
    id: string;
    title: string;
    slug: string;
    status: PostStatus;
    sourceUrl: string | null;
  }>;
}

async function ensureUniquePostSlug(baseTitle: string): Promise<string> {
  const baseSlug = toSlug(baseTitle) || `ai-news-${Date.now()}`;
  const existing = await prisma.post.findUnique({ where: { slug: baseSlug }, select: { id: true } });
  if (!existing) return baseSlug;
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${baseSlug}-${suffix}`;
}

const FALLBACK_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-flash-latest',
  'gemini-3-flash-preview',
  'gemini-flash-lite-latest',
];
const RETRYABLE_STATUS_CODES = new Set([429, 500, 502, 503, 504]);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiCurator(
  candidates: NewsCandidate[],
  affiliates: Array<{ id: string; name: string; category: string | null; description: string | null }>,
  limit: number
) {
  const modelChain = Array.from(new Set([env.geminiModel, ...FALLBACK_MODELS].filter(Boolean)));

  const systemPrompt = [
    'Bạn là biên tập viên kỹ thuật cho Kodexi — nền tảng chia sẻ Source Code, 20 Web Tools miễn phí, Game Dev và Tech Blog cho lập trình viên Việt Nam.',
    `Từ danh sách tin tức đầu vào, hãy chọn tối đa ${limit} tin MỚI, GIÁ TRỊ NHẤT và phù hợp với lập trình Web/Fullstack, AI Dev Tools hoặc Game Dev.`,
    'Quy tắc bắt buộc:',
    '1. Không sao chép nguyên văn. Hãy tổng hợp và viết lại thành bài phân tích ngắn gọn, tự nhiên bằng tiếng Việt chuẩn Markdown (dùng các mục ## rõ ràng).',
    '2. Cuối phần content luôn có dòng nguồn tham khảo dạng: "\\n\\n---\\n*Nguồn tham khảo: [<sourceName>](<sourceUrl>)*".',
    '3. Nếu tin không phù hợp hoặc mang tính quảng cáo rác, đặt relevant=false.',
    '4. Nếu nội dung liên quan tự nhiên tới một affiliate trong danh sách, điền affiliateId khớp chính xác UUID; nếu không liên quan, trả null.',
    '5. Không bịa đặt số liệu hoặc thông tin không có trong tóm tắt nguồn.',
  ].join('\n');

  const userPayload = {
    limit,
    availableAffiliates: affiliates,
    candidates: candidates.map((c) => ({
      title: c.title,
      summary: c.summary,
      sourceName: c.sourceName,
      sourceUrl: c.url,
      tags: c.tags,
      publishedAt: c.publishedAt,
    })),
  };

  const requestBody = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: 'user', parts: [{ text: JSON.stringify(userPayload) }] }],
    generationConfig: {
      temperature: 0.4,
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          articles: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                sourceUrl: { type: 'STRING' },
                relevant: { type: 'BOOLEAN' },
                title: { type: 'STRING' },
                excerpt: { type: 'STRING' },
                content: { type: 'STRING' },
                tags: { type: 'ARRAY', items: { type: 'STRING' } },
                readingTime: { type: 'INTEGER' },
                affiliateId: { type: 'STRING', nullable: true },
              },
              required: ['sourceUrl', 'relevant', 'title', 'excerpt', 'content', 'tags', 'readingTime'],
            },
          },
        },
        required: ['articles'],
      },
    },
  });

  let lastStatus = 502;
  let lastErrorText = '';

  for (const model of modelChain) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;

    for (let attempt = 0; attempt < 2; attempt++) {
      let response: Response;
      try {
        response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: AbortSignal.timeout(45000),
          body: requestBody,
        });
      } catch (err) {
        lastStatus = 504;
        lastErrorText = err instanceof Error ? err.message : 'Timeout kết nối Gemini API';
        if (attempt === 0) await sleep(1000);
        continue;
      }

      if (response.ok) {
        const data = (await response.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!rawText) {
          throw new AppError('Gemini API không trả về nội dung hợp lệ', 502);
        }

        let parsedJson: unknown;
        try {
          parsedJson = JSON.parse(rawText);
        } catch {
          throw new AppError('Dữ liệu JSON từ Gemini không đúng định dạng', 502);
        }

        return geminiResponseSchema.parse(parsedJson);
      }

      lastStatus = response.status;
      lastErrorText = await response.text().catch(() => '');

      // Retry same model once on transient overload, otherwise move to next fallback model
      if (RETRYABLE_STATUS_CODES.has(response.status)) {
        if (attempt === 0) {
          await sleep(1200);
          continue;
        }
        break;
      }

      // Skip unavailable/deprecated model name and try next fallback
      if (response.status === 404) {
        break;
      }

      throw new AppError(
        `Gemini API lỗi (${response.status}): ${lastErrorText.slice(0, 200) || 'Không thể xử lý yêu cầu'}`,
        502
      );
    }
  }

  throw new AppError(
    `Các model Gemini đều đang quá tải tạm thời (${lastStatus}). Vui lòng thử lại sau vài giây hoặc giảm số bài xuống 1–2 bài.`,
    503
  );
}

/**
 * Fetches fresh tech news, curates/rewrites them in Vietnamese with Gemini, and saves posts into DB.
 */
export async function syncAiBlogPosts(options: AiSyncOptions): Promise<AiSyncResult> {
  if (!env.geminiApiKey) {
    throw new AppError('Chưa cấu hình GEMINI_API_KEY trong server/.env', 400);
  }

  const topic = options.topic || 'all';
  const limit = Math.min(Math.max(options.limit ?? 2, 1), 5);
  const autoPublish = options.autoPublish ?? env.aiAutoPublish;
  const targetStatus = autoPublish ? PostStatus.PUBLISHED : PostStatus.DRAFT;

  const candidates = await fetchFreshNewsCandidates(topic, Math.max(limit * 4, 10));
  if (candidates.length === 0) {
    return {
      scannedCount: 0,
      createdCount: 0,
      skippedCount: 0,
      statusUsed: targetStatus,
      posts: [],
    };
  }

  const affiliates = await prisma.affiliateLink.findMany({
    where: { isActive: true },
    select: { id: true, name: true, category: true, description: true },
  });
  const validAffiliateIds = new Set(affiliates.map((a) => a.id));
  const candidateByUrl = new Map(candidates.map((c) => [c.url, c]));

  const curated = await callGeminiCurator(candidates, affiliates, limit);
  const createdPosts: AiSyncResult['posts'] = [];
  let skippedCount = 0;

  for (const item of curated.articles) {
    if (!item.relevant || createdPosts.length >= limit) {
      skippedCount += 1;
      continue;
    }

    const matchedCandidate = candidateByUrl.get(item.sourceUrl);
    if (!matchedCandidate) {
      skippedCount += 1;
      continue;
    }

    const duplicate = await prisma.post.findUnique({
      where: { sourceUrl: matchedCandidate.url },
      select: { id: true },
    });
    if (duplicate) {
      skippedCount += 1;
      continue;
    }

    const slug = await ensureUniquePostSlug(item.title);
    const cleanTags = Array.from(
      new Set(item.tags.map((t) => t.trim()).filter(Boolean))
    ).slice(0, 5);
    const affiliateId =
      item.affiliateId && validAffiliateIds.has(item.affiliateId) ? item.affiliateId : null;

    const created = await prisma.post.create({
      data: {
        title: item.title.trim(),
        slug,
        excerpt: item.excerpt.trim(),
        content: item.content.trim(),
        coverImage: matchedCandidate.coverImage,
        sourceUrl: matchedCandidate.url,
        isAiGenerated: true,
        tags: cleanTags.length > 0 ? cleanTags : matchedCandidate.tags,
        status: targetStatus,
        readingTime: item.readingTime,
        authorId: options.authorId,
        affiliateId,
        publishedAt: targetStatus === PostStatus.PUBLISHED ? new Date() : null,
      },
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        sourceUrl: true,
      },
    });

    createdPosts.push(created);
  }

  if (createdPosts.length > 0 && targetStatus === PostStatus.PUBLISHED) {
    await cacheDelete([CACHE_KEYS.PUBLIC_POSTS, CACHE_KEYS.PUBLIC_HOME]);
  }

  return {
    scannedCount: candidates.length,
    createdCount: createdPosts.length,
    skippedCount,
    statusUsed: targetStatus,
    posts: createdPosts,
  };
}
