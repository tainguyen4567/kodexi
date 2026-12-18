import { z } from 'zod';

export const feedbackTargetQuerySchema = z.object({
  query: z.object({
    targetType: z.enum(['PRODUCT', 'POST']),
    targetId: z.string().uuid('ID đối tượng không hợp lệ'),
  }),
});

export const createFeedbackSchema = z.object({
  body: z.object({
    targetType: z.enum(['PRODUCT', 'POST']),
    targetId: z.string().uuid('ID đối tượng không hợp lệ'),
    rating: z.number().int().min(1, 'Đánh giá tối thiểu 1 sao').max(5, 'Đánh giá tối đa 5 sao'),
    comment: z
      .string()
      .trim()
      .min(4, 'Nội dung đánh giá tối thiểu 4 ký tự')
      .max(1500, 'Nội dung đánh giá tối đa 1500 ký tự'),
  }),
});
