import crypto from 'crypto';
import { z } from 'zod';
import { env } from '../config/env';

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
  source: 'rule' | 'cache' | 'gemini' | 'bypass';
}

const geminiModerationSchema = z.object({
  allowed: z.boolean(),
  reason: z.string().max(240).optional(),
});

// Fast in-memory LRU-style cache (5 mins) to avoid repeating Gemini calls for identical phrases
const moderationCache = new Map<string, { result: ModerationResult; expiresAt: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

function stripVietnameseTones(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

// Deterministic regex for blatant Vietnamese/English vulgarity, slurs, or abusive phrases (< 1ms).
const BLOCKED_TOKEN_PATTERNS: RegExp[] = [
  /\b(d[.\s_-]*m|dmm|dkm|vcl|vkl|vl|clm|cmm|cmnr|cc|lon|buoi|cac|d[.\s_-]*i|du\s*ma|du\s*me|dit\s*me|dit\s*cu|dit\s*bo|bo\s*lao|oc\s*cho|cho\s*chet|cho\s*che|suc\s*vat|mat\s*day|vo\s*hoc|ngu\s*vcl|ngu\s*vl|thang\s*cho|con\s*cho|con\s*di|do\s*ngu|rac\s*ruoi|cut\s*me|vo\s*van\s*hoa|thang\s*ngu|con\s*ngu|dm\s*may|me\s*may)\b/i,
  /\b(fuck|fucking|motherfucker|bitch|asshole|bullshit|bastard|slut|whore|dickhead|retard|nigger|faggot|cunt|stfu|kys|idiot|stupid\s*ass)\b/i,
];

function checkDeterministicProfanity(text: string): ModerationResult | null {
  const lower = text.toLowerCase();
  const normalized = stripVietnameseTones(text).replace(/[@4]/g, 'a').replace(/[0]/g, 'o');

  for (const pattern of BLOCKED_TOKEN_PATTERNS) {
    if (pattern.test(lower) || pattern.test(normalized)) {
      return {
        allowed: false,
        reason: 'Nội dung chứa từ ngữ thô tục hoặc công kích thiếu văn hóa.',
        source: 'rule',
      };
    }
  }
  return null;
}

async function checkWithFastGemini(text: string): Promise<ModerationResult | null> {
  if (!env.geminiApiKey) return null;

  const modelChain = ['gemini-2.5-flash', 'gemini-3.5-flash-lite'];
  const systemPrompt = [
    'Kiểm duyệt bình luận Kodexi (VN/EN).',
    'Từ chối (allowed=false) nếu có: chửi thề, tục tĩu, viết tắt bậy, xúc phạm/miệt thị, phân biệt, đe dọa, khiêu dâm hoặc spam lừa đảo.',
    'Chấp nhận (allowed=true) nếu bình luận lịch sự, hỏi đáp hoặc góp ý kỹ thuật xây dựng.',
    'Nếu allowed=false, ghi reason tiếng Việt tối đa 12 từ.',
  ].join(' ');

  for (const model of modelChain) {
    const body = JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text }] }],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 64,
        ...(model.startsWith('gemini-2.5') ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            allowed: { type: 'BOOLEAN' },
            reason: { type: 'STRING' },
          },
          required: ['allowed'],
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
        signal: AbortSignal.timeout(4000),
        body,
      });
      if (!res.ok) continue;

      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      const raw = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!raw) continue;

      const parsed = geminiModerationSchema.safeParse(JSON.parse(raw));
      if (!parsed.success) continue;

      return {
        allowed: parsed.data.allowed,
        reason: parsed.data.reason,
        source: 'gemini',
      };
    } catch {
      continue;
    }
  }
  return null;
}

/**
 * Synchronous <1ms pre-filter for immediate rejection of blatant profanity/slurs.
 */
export function precheckCommentFast(comment: string): ModerationResult {
  const ruleHit = checkDeterministicProfanity(comment);
  if (ruleHit) return ruleHit;

  const cacheKey = crypto.createHash('sha1').update(comment.trim().toLowerCase()).digest('hex');
  const cached = moderationCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { ...cached.result, source: 'cache' };
  }

  return { allowed: true, source: 'rule' };
}

/**
 * Validates comments rapidly with deterministic rules, cache, and Gemini AI.
 */
export async function moderateComment(comment: string): Promise<ModerationResult> {
  const fast = precheckCommentFast(comment);
  if (!fast.allowed || fast.source === 'cache') return fast;

  const cacheKey = crypto.createHash('sha1').update(comment.trim().toLowerCase()).digest('hex');
  const aiResult = await checkWithFastGemini(comment);
  if (aiResult) {
    if (moderationCache.size > 500) {
      moderationCache.clear();
    }
    moderationCache.set(cacheKey, {
      result: aiResult,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return aiResult;
  }

  return { allowed: true, source: 'bypass' };
}
