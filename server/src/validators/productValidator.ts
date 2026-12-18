import { z } from 'zod';

export const productSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Tên sản phẩm tối thiểu 3 ký tự'),
    slug: z.string().min(2).optional(),
    category: z.enum(['SOURCE_CODE', 'GAME']).default('SOURCE_CODE'),
    tagline: z.string().optional(),
    description: z.string().min(10, 'Mô tả tối thiểu 10 ký tự'),
    price: z.number().int().min(0).default(0),
    originalPrice: z.number().int().min(0).optional().nullable(),
    isFree: z.boolean().optional(),
    thumbnailUrl: z.string().url().optional().or(z.literal('')).nullable(),
    previewUrl: z.string().url().optional().or(z.literal('')).nullable(),
    demoUrl: z.string().url().optional().or(z.literal('')).nullable(),
    downloadUrl: z.string().url().optional().or(z.literal('')).nullable(),
    storageKey: z.string().max(400).optional().or(z.literal('')).nullable(),
    techStack: z.array(z.string()).default([]),
    features: z.array(z.string()).default([]),
    version: z.string().default('1.0.0'),
    isPublished: z.boolean().default(true),
  }),
});

export const productPricingSchema = z.object({
  body: z.object({
    price: z.number().int().min(0).optional(),
    originalPrice: z.number().int().min(0).nullable().optional(),
    isPublished: z.boolean().optional(),
  }),
});
