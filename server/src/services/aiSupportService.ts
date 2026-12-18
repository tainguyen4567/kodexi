import { PostStatus, ProductCategory } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { cacheGetOrSet } from '../utils/cache';

export interface SupportChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface SupportChatResponse {
  reply: string;
  suggestedLinks: Array<{ label: string; path: string }>;
}

const aiSupportSchema = z.object({
  reply: z.string().min(1),
  suggestedLinks: z
    .array(
      z.object({
        label: z.string().min(1).max(60),
        path: z.string().min(1).max(160),
      })
    )
    .max(4)
    .default([]),
});

const TOOL_CATALOG = [
  'QR gắn Logo (/tools/tao-ma-qr-gan-logo)',
  'Nén ảnh WebP (/tools/nen-anh-webp)',
  'Format JSON / SQL (/tools/format-json-sql)',
  'Base64 / JWT / SHA-256 / UUID (/tools/base64-jwt-sha256-uuid)',
  'Regex Tester (/tools/regex-tester)',
  'Tính lương Gross -> Net (/tools/tinh-luong-gross-net)',
  'Lãi kép & Vay trả góp (/tools/tinh-lai-kep-vay-ngan-hang)',
  'Tạo mã VietQR (/tools/tao-ma-vietqr)',
];

async function getKnowledgeSnapshot() {
  return cacheGetOrSet('kodexi:ai:support_knowledge', 60, async () => {
    const [products, posts, affiliates] = await Promise.all([
      prisma.product.findMany({
        where: { isPublished: true },
        select: {
          title: true,
          slug: true,
          category: true,
          price: true,
          tagline: true,
          techStack: true,
          previewUrl: true,
        },
        orderBy: { downloadCount: 'desc' },
        take: 16,
      }),
      prisma.post.findMany({
        where: { status: PostStatus.PUBLISHED },
        select: { title: true, slug: true, readingTime: true },
        orderBy: { createdAt: 'desc' },
        take: 8,
      }),
      prisma.affiliateLink.findMany({
        where: { isActive: true },
        select: { code: true, name: true, category: true, description: true },
        take: 6,
      }),
    ]);

    return {
      sourceCodes: products
        .filter((p) => p.category === ProductCategory.SOURCE_CODE)
        .map((p) => ({
          title: p.title,
          path: `/store/${p.slug}`,
          priceVnd: p.price,
          tagline: p.tagline,
          tech: p.techStack.slice(0, 4),
        })),
      games: products
        .filter((p) => p.category === ProductCategory.GAME)
        .map((g) => ({
          title: g.title,
          path: `/games/${g.slug}`,
          priceVnd: g.price,
          hasWebDemo: Boolean(g.previewUrl),
          tech: g.techStack.slice(0, 4),
        })),
      posts: posts.map((post) => ({
        title: post.title,
        path: `/blog/${post.slug}`,
        readingTime: post.readingTime,
      })),
      deals: affiliates.map((d) => ({
        name: d.name,
        category: d.category,
        description: d.description,
        path: '/deals',
      })),
      tools: TOOL_CATALOG,
    };
  });
}

function buildRuleFallbackReply(message: string, knowledge: Awaited<ReturnType<typeof getKnowledgeSnapshot>>): SupportChatResponse {
  const q = message.toLowerCase();
  if (q.includes('vietqr') || q.includes('thanh toán') || q.includes('mua')) {
    return {
      reply:
        'Tại Kodexi, bạn có thể mua Source Code hoặc Game bản quyền qua mã **VietQR** ngay trong trang chi tiết sản phẩm. Sau khi chuyển khoản đúng nội dung đơn hàng, gửi biên lai về `tantainguyen5342@gmail.com` để được kích hoạt kho tải trọn đời.',
      suggestedLinks: [
        { label: 'Xem Source Code', path: '/store' },
        { label: 'Xem Game Store', path: '/games' },
      ],
    };
  }
  if (q.includes('game') || q.includes('chơi thử') || q.includes('apk')) {
    return {
      reply:
        'Bạn có thể chơi thử WebGL trực tiếp hoặc tải bản Demo / APK trong **Game Store**. Các game 0đ được tải miễn phí, còn game bản quyền có nút mua qua VietQR.',
      suggestedLinks: knowledge.games.slice(0, 2).map((g) => ({ label: g.title, path: g.path })),
    };
  }
  if (q.includes('tool') || q.includes('qr') || q.includes('webp') || q.includes('json')) {
    return {
      reply:
        'Kodexi có **20 Web Tools 100% Client-Side miễn phí** chạy trực tiếp trong RAM trình duyệt (Tạo QR gắn logo, nén WebP, Format JSON/SQL, JWT, tính lương Gross-Net...).',
      suggestedLinks: [{ label: 'Mở 20 Web Tools', path: '/tools' }],
    };
  }
  return {
    reply:
      'Xin chào! Mình là **Kodexi AI Assistant**. Mình có thể tư vấn Source Code, Game Store, hướng dẫn thanh toán VietQR, tìm Web Tool 0đ hoặc hỗ trợ tài khoản (OTP / Hồ sơ). Bạn đang quan tâm phần nào?',
    suggestedLinks: [
      { label: 'Source Code Store', path: '/store' },
      { label: 'Game Store', path: '/games' },
      { label: '20 Web Tools 0đ', path: '/tools' },
    ],
  };
}

export async function generateSupportReply(
  message: string,
  history: SupportChatMessage[] = []
): Promise<SupportChatResponse> {
  const knowledge = await getKnowledgeSnapshot();

  if (!env.geminiApiKey) {
    return buildRuleFallbackReply(message, knowledge);
  }

  const systemPrompt = [
    'Bạn là Kodexi AI Assistant — trợ lý hỗ trợ khách hàng chính thức của nền tảng Kodexi (Việt Nam).',
    'Phong cách: Lịch sự, súc tích, chuyên nghiệp, trả lời tiếng Việt dễ hiểu (tối đa 3-4 câu ngắn gọn).',
    'Thông tin vận hành Kodexi:',
    '- Thanh toán sản phẩm/game có phí: Quét mã VietQR theo nội dung đơn, gửi ảnh biên lai + mã đơn về email tantainguyen5342@gmail.com để kích hoạt tải trọn đời.',
    '- Sản phẩm/Game 0đ: Nhập email nhận link hoặc bấm tải/chơi thử WebGL trực tiếp.',
    '- Web Tools (/tools): 20 công cụ chạy 100% trên trình duyệt, không lưu dữ liệu lên server.',
    '- Tài khoản: Hỗ trợ đăng nhập Google OAuth, đăng ký & quên mật khẩu qua mã OTP 6 số gửi email, đổi mật khẩu, cắt ảnh bìa/avatar và khóa hồ sơ riêng tư trong /profile.',
    'Chỉ đề xuất link nội bộ có dạng /store/..., /games/..., /tools/..., /blog/..., /deals, /profile, /contact dựa trên dữ liệu thực dưới đây, KHÔNG bịa đặt sản phẩm không có.',
    `Dữ liệu hệ thống hiện tại:\n${JSON.stringify(knowledge)}`,
  ].join('\n');

  const trimmedHistory = history.slice(-6).map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content.slice(0, 600) }],
  }));

  const modelChain = ['gemini-3-flash-preview', 'gemini-2.5-flash', 'gemini-3.5-flash-lite'];
  for (const model of modelChain) {
    const perModelBody = JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [...trimmedHistory, { role: 'user', parts: [{ text: message }] }],
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 450,
        ...(model.startsWith('gemini-2.5') ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            reply: { type: 'STRING' },
            suggestedLinks: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  label: { type: 'STRING' },
                  path: { type: 'STRING' },
                },
                required: ['label', 'path'],
              },
            },
          },
          required: ['reply', 'suggestedLinks'],
        },
      },
    });
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        env.geminiApiKey
      )}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(8000),
        body: perModelBody,
      });
      if (!res.ok) continue;

      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!raw) continue;

      const parsed = aiSupportSchema.safeParse(JSON.parse(raw));
      if (!parsed.success) continue;

      return {
        reply: parsed.data.reply,
        suggestedLinks: parsed.data.suggestedLinks
          .filter((l) => l.path.startsWith('/'))
          .slice(0, 3),
      };
    } catch {
      continue;
    }
  }

  if (message.trim().length > 1000) {
    throw new AppError('Câu hỏi quá dài', 400);
  }
  return buildRuleFallbackReply(message, knowledge);
}
