import { z } from 'zod';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const signUploadSchema = z.object({
  body: z.object({
    provider: z.enum(['cloudinary']).default('cloudinary'),
    fileName: z.string().min(1).max(200),
    contentType: z.enum(ALLOWED_IMAGE_MIME_TYPES, {
      errorMap: () => ({ message: 'Chỉ hỗ trợ ảnh JPG, PNG, WebP hoặc AVIF' }),
    }),
    fileSize: z
      .number()
      .int()
      .positive()
      .max(MAX_IMAGE_SIZE_BYTES, 'Dung lượng ảnh tối đa là 5MB'),
    folder: z.enum(['posts', 'games', 'products']).default('posts'),
  }),
});
