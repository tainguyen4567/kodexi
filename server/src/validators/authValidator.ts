import { z } from 'zod';

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  }),
});

export const registerOtpRequestSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Họ tên tối thiểu 2 ký tự')
      .max(80, 'Họ tên tối đa 80 ký tự'),
    email: z.string().trim().email('Email không hợp lệ'),
    password: z
      .string()
      .min(6, 'Mật khẩu tối thiểu 6 ký tự')
      .max(100, 'Mật khẩu tối đa 100 ký tự')
      .optional(),
  }),
});

export const registerOtpVerifySchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Họ tên tối thiểu 2 ký tự')
      .max(80, 'Họ tên tối đa 80 ký tự')
      .optional(),
    email: z.string().trim().email('Email không hợp lệ'),
    code: z.string().trim().regex(/^\d{6}$/, 'Mã OTP phải gồm đúng 6 chữ số'),
    password: z
      .string()
      .min(6, 'Mật khẩu tối thiểu 6 ký tự')
      .max(100, 'Mật khẩu tối đa 100 ký tự')
      .optional(),
  }),
});

export const googleLoginSchema = z.object({
  body: z.object({
    credential: z.string().min(1, 'Thiếu Google credential token'),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Email không hợp lệ'),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Email không hợp lệ'),
    code: z.string().trim().regex(/^\d{6}$/, 'Mã OTP phải gồm đúng 6 chữ số'),
    password: z
      .string()
      .min(6, 'Mật khẩu mới tối thiểu 6 ký tự')
      .max(100, 'Mật khẩu mới tối đa 100 ký tự'),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự').max(80).optional(),
    handle: z
      .string()
      .trim()
      .regex(/^[a-zA-Z0-9._-]{3,30}$/, 'Handle chỉ gồm chữ, số, dấu chấm, gạch ngang/dưới (3-30 ký tự)')
      .or(z.literal(''))
      .optional(),
    bio: z.string().trim().max(400, 'Tiểu sử tối đa 400 ký tự').optional(),
    location: z.string().trim().max(80, 'Địa điểm tối đa 80 ký tự').optional(),
    avatarUrl: z.string().trim().url('Avatar URL không hợp lệ').or(z.literal('')).optional(),
    coverUrl: z.string().trim().url('Ảnh bìa URL không hợp lệ').or(z.literal('')).optional(),
    isProfileLocked: z.boolean().optional(),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(6, 'Mật khẩu hiện tại tối thiểu 6 ký tự').optional(),
    newPassword: z
      .string()
      .min(6, 'Mật khẩu mới tối thiểu 6 ký tự')
      .max(100, 'Mật khẩu mới tối đa 100 ký tự'),
  }),
});
