import { z } from 'zod';

export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const;

export const ALLOWED_PACKAGE_MIME_TYPES = [
  'application/zip',
  'application/x-zip-compressed',
  'application/vnd.android.package-archive',
  'application/octet-stream',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_SUPABASE_PACKAGE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB (Supabase Free limit)

export const signUploadSchema = z.object({
  body: z
    .object({
      provider: z.enum(['cloudinary', 'supabase', 'imagekit']).default('cloudinary'),
      kind: z.enum(['image', 'package']).default('image'),
      visibility: z.enum(['public', 'private']).default('public'),
      fileName: z.string().min(1).max(200),
      contentType: z.string().min(1).max(120),
      fileSize: z.number().int().positive(),
      folder: z.enum(['posts', 'games', 'products', 'avatars']).default('posts'),
    })
    .superRefine((val, ctx) => {
      if (val.kind === 'image') {
        if (
          !ALLOWED_IMAGE_MIME_TYPES.includes(
            val.contentType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
          )
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Ảnh chỉ hỗ trợ JPG, PNG, WebP hoặc AVIF',
          });
        }
        if (val.fileSize > MAX_IMAGE_SIZE_BYTES) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Dung lượng ảnh tối đa là 5MB',
          });
        }
      } else {
        if (val.provider !== 'supabase') {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'File APK/ZIP cần chọn Supabase Storage (không dùng Cloudinary)',
          });
        }
        const lowerName = val.fileName.toLowerCase();
        const hasAllowedExt =
          lowerName.endsWith('.zip') || lowerName.endsWith('.apk') || lowerName.endsWith('.aab');
        if (
          !hasAllowedExt ||
          !ALLOWED_PACKAGE_MIME_TYPES.includes(
            val.contentType as (typeof ALLOWED_PACKAGE_MIME_TYPES)[number]
          )
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Gói tải về chỉ hỗ trợ định dạng .zip, .apk hoặc .aab',
          });
        }
        if (val.fileSize > MAX_SUPABASE_PACKAGE_SIZE_BYTES) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Gói Supabase Free hỗ trợ tối đa 50MB/file (file nặng hơn hãy dùng Cloudflare R2)',
          });
        }
      }
    }),
});

export const signedDownloadSchema = z.object({
  body: z.object({
    storageKey: z.string().min(3).max(400),
    expiresIn: z.number().int().min(60).max(86400).default(900),
  }),
});
