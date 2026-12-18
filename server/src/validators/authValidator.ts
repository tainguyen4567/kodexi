import { z } from 'zod';

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  }),
});

export const registerSchema = z.object({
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
      .max(100, 'Mật khẩu tối đa 100 ký tự'),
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
  body: z
    .object({
      token: z.string().trim().min(16).optional(),
      email: z.string().trim().email('Email không hợp lệ').optional(),
      code: z
        .string()
        .trim()
        .regex(/^\d{6}$/, 'Mã xác nhận phải gồm đúng 6 chữ số')
        .optional(),
      password: z
        .string()
        .min(6, 'Mật khẩu mới tối thiểu 6 ký tự')
        .max(100, 'Mật khẩu mới tối đa 100 ký tự'),
    })
    .refine(
      (data) => Boolean(data.token) || Boolean(data.email && data.code),
      'Cần cung cấp token khôi phục hoặc email kèm mã xác nhận 6 số'
    ),
});
