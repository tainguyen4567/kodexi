import { z } from 'zod';

export const affiliateSchema = z.object({
  body: z.object({
    code: z
      .string()
      .min(2)
      .regex(/^[a-z0-9-]+$/, 'Code chỉ gồm chữ thường, số và dấu gạch ngang'),
    name: z.string().min(2, 'Tên Affiliate tối thiểu 2 ký tự'),
    targetUrl: z.string().url('URL đích không hợp lệ'),
    category: z.string().optional(),
    description: z.string().optional(),
    isActive: z.boolean().default(true),
  }),
});

export const subscriberSchema = z.object({
  body: z.object({
    email: z.string().email('Email không hợp lệ'),
    source: z.string().default('FOOTER'),
    productId: z.string().uuid().optional(),
  }),
});
