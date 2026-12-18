import { z } from 'zod';
import { env } from '../config/env';

export interface ModerationResult {
  allowed: boolean;
  reason?: string;
  source: 'rule' | 'gemini' | 'bypass';
}

const geminiModerationSchema = z.object({
  allowed: z.boolean(),
  reason: z.string().max(240).optional(),
});

const MODERATION_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-flash-latest',
];

function stripVietnameseTones(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

// Deterministic regex for blatant Vietnamese/English vulgarity, slurs, or abusive phrases.
// Matched against word boundaries so legitimate Vietnamese/English words are not false-flagged.
const BLOCKED_TOKEN_PATTERNS: RegExp[] = [
  /\b(d[.\s_-]*m|dmm|dkm|vcl|vkl|vl|clm|cmm|cmnr|cc|lon|buoi|cac|d[.\s_-]*i|du\s*ma|du\s*me|dit\s*me|dit\s*cu|dit\s*bo|bo\s*lao|oc\s*cho|cho\s*che[td]|súc\s*vật|suc\s*vat|mat\s*day|vo\s*hoc|ngu\s*vcl|ngu\s*vl|thang\s*cho|con\s*cho|con\s*di|do\s*ngu|rac\s*ruoi|c[.\s_-]*u[.\s_-]*t|cut\s*me)\b/i,
  /\b(fuck|fucking|motherfucker|bitch|asshole|bullshit|bastard|slut|whore|dickhead|retard|nigger|faggot|cunt|stfu|kys)\b/i,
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

async function checkWithGemini(text: string): Promise<ModerationResult | null> {
  if (!env.geminiApiKey) return null;

  const modelChain = Array.from(new Set([env.geminiModel, ...MODERATION_MODELS].filter(Boolean)));
  const systemPrompt = [
    'Bạn là hệ thống kiểm duyệt bình luận tự động cho nền tảng công nghệ Kodexi.',
    'Nhiệm vụ: đánh giá xem một bình luận tiếng Việt hoặc tiếng Anh có phù hợp với cộng đồng lập trình văn minh hay không.',
    'TỪ CHỐI (allowed = false) nếu nội dung có bất kỳ yếu tố nào sau đây:',
    '- Chửi thề, văng tục, từ lóng/viết tắt tục tĩu (kể cả viết tắt, chèn dấu chấm, teencode hoặc né dấu).',
    '- Xúc phạm cá nhân, miệt thị, phân biệt vùng miền/giới tính/tôn giáo, đe dọa hoặc bắt nạt.',
    '- Nội dung khiêu dâm, kích động bạo lực hoặc spam lừa đảo/cá độ.',
    'CHẤP NHẬN (allowed = true) nếu là nhận xét lịch sự, khen ngợi, góp ý kỹ thuật thẳng thắn hoặc phê bình mang tính xây dựng (ví dụ: "code hơi rối", "cần bổ sung tài liệu", "chơi thử hơi giật").',
    'Nếu từ chối, viết reason ngắn gọn tối đa 15 từ bằng tiếng Việt giải thích lịch sự.',
  ].join('\n');

  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: [{ role: 'user', parts: [{ text: `Bình luận cần kiểm duyệt:\n"""\n${text}\n"""` }] }],
    generationConfig: {
      temperature: 0,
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

  for (const model of modelChain) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        env.geminiApiKey
      )}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(5000),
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
 * Validates user feedback using deterministic profanity rules first, then Gemini semantic moderation.
 */
export async function moderateComment(comment: string): Promise<ModerationResult> {
  const ruleHit = checkDeterministicProfanity(comment);
  if (ruleHit) return ruleHit;

  const aiResult = await checkWithGemini(comment);
  if (aiResult) return aiResult;

  return { allowed: true, source: 'bypass' };
}
