import { z } from 'zod';

export const productSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Tên sản phẩm tối thiểu 3 ký tự'),
    slug: z.string().min(2).optional(),
    tagline: z.string().optional(),
    description: z.string().min(10, 'Mô tả tối thiểu 10 ký tự'),
    price: z.number().int().min(0).default(0),
    originalPrice: z.number().int().min(0).optional().nullable(),
    isFree: z.boolean().optional(),
    thumbnailUrl: z.string().url().optional().or(z.literal('')).nullable(),
    previewUrl: z.string().url().optional().or(z.literal('')).nullable(),
    techStack: z.array(z.string()).default([]),
    features: z.array(z.string()).default([]),
    version: z.string().default('1.0.0'),
    isPublished: z.boolean().default(true),
  }),
});
