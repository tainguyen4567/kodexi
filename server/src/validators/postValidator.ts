import { z } from 'zod';

export const postSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Tiêu đề tối thiểu 3 ký tự'),
    slug: z.string().min(2).optional(),
    excerpt: z.string().optional(),
    content: z.string().min(10, 'Nội dung bài viết tối thiểu 10 ký tự'),
    coverImage: z.string().url().optional().or(z.literal('')).nullable(),
    sourceUrl: z.string().url().optional().or(z.literal('')).nullable(),
    tags: z.array(z.string()).default([]),
    status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
    readingTime: z.number().int().min(1).default(5),
    affiliateId: z.string().uuid().optional().nullable(),
  }),
});

export const postStatusSchema = z.object({
  body: z.object({
    status: z.enum(['DRAFT', 'PUBLISHED']),
  }),
});

export const aiSyncPostsSchema = z.object({
  body: z.object({
    topic: z.enum(['all', 'webdev', 'ai', 'gamedev']).default('all'),
    limit: z.number().int().min(1).max(5).default(2),
    autoPublish: z.boolean().optional(),
  }),
});
