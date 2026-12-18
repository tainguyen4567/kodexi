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
    parentId: z.string().uuid('ID bình luận gốc không hợp lệ').optional().nullable(),
    rating: z.number().int().min(1, 'Đánh giá tối thiểu 1 sao').max(5, 'Đánh giá tối đa 5 sao').optional().default(5),
    comment: z
      .string()
      .trim()
      .min(2, 'Nội dung bình luận tối thiểu 2 ký tự')
      .max(1500, 'Nội dung bình luận tối đa 1500 ký tự'),
  }),
});

export const updateFeedbackSchema = z.object({
  body: z.object({
    rating: z.number().int().min(1, 'Đánh giá tối thiểu 1 sao').max(5, 'Đánh giá tối đa 5 sao').optional(),
    comment: z
      .string()
      .trim()
      .min(2, 'Nội dung bình luận tối thiểu 2 ký tự')
      .max(1500, 'Nội dung bình luận tối đa 1500 ký tự'),
  }),
});
