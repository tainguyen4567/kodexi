import { z } from 'zod';

export const supportChatSchema = z.object({
  body: z.object({
    message: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập câu hỏi cần hỗ trợ')
      .max(1000, 'Câu hỏi tối đa 1000 ký tự'),
    history: z
      .array(
        z.object({
          role: z.enum(['user', 'assistant']),
          content: z.string().max(1000),
        })
      )
      .max(10)
      .optional()
      .default([]),
  }),
});
