import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { Role } from '@prisma/client';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { signToken } from '../utils/jwt';
import { isMailConfigured, sendPasswordResetEmail } from './mailService';

const googleClient = new OAuth2Client(env.googleClientId);
const RESET_EXPIRY_MINUTES = 15;
const MAX_RESET_ATTEMPTS = 5;

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const sha256 = (value: string) => crypto.createHash('sha256').update(value).digest('hex');

const formatAuthResponse = (user: {
  id: string;
  email: string;
  name: string | null;
  role: Role;
  avatarUrl: string | null;
}) => {
  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatarUrl: user.avatarUrl,
    },
  };
};

export const login = async (email: string, password: string) => {
  const normalizedEmail = normalizeEmail(email);
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    throw new AppError('Email hoặc mật khẩu không chính xác', 401);
  }
  if (!user.passwordHash) {
    if (user.googleId) {
      throw new AppError(
        'Tài khoản này đăng ký bằng Google. Vui lòng đăng nhập bằng Google hoặc chọn Quên mật khẩu để tạo mật khẩu.',
        401
      );
    }
    throw new AppError('Email hoặc mật khẩu không chính xác', 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Email hoặc mật khẩu không chính xác', 401);
  }

  return formatAuthResponse(user);
};

export const register = async (name: string, email: string, password: string) => {
  const normalizedEmail = normalizeEmail(email);
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (existing) {
    if (existing.googleId && !existing.passwordHash) {
      throw new AppError(
        'Email này đã liên kết với Google. Vui lòng đăng nhập Google hoặc dùng Quên mật khẩu để đặt mật khẩu.',
        409
      );
    }
    throw new AppError('Email này đã được sử dụng. Vui lòng đăng nhập hoặc khôi phục mật khẩu.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      email: normalizedEmail,
      name: name.trim(),
      passwordHash,
      role: Role.CUSTOMER,
    },
  });

  return formatAuthResponse(user);
};

export const forgotPassword = async (email: string) => {
  const normalizedEmail = normalizeEmail(email);
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  const genericMessage =
    'Nếu email tồn tại trong hệ thống, mã xác nhận 6 số và liên kết đặt lại mật khẩu đã được gửi.';

  if (!user) {
    return {
      message: genericMessage,
      mailConfigured: isMailConfigured(),
    };
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const rawToken = crypto.randomBytes(32).toString('hex');
  const resetCodeHash = sha256(`${normalizedEmail}:${code}`);
  const resetTokenHash = sha256(rawToken);
  const resetExpiresAt = new Date(Date.now() + RESET_EXPIRY_MINUTES * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetCodeHash,
      resetTokenHash,
      resetExpiresAt,
      resetAttempts: 0,
    },
  });

  const baseClientUrl =
    env.clientUrl
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)[0] || 'http://localhost:5173';
  const resetUrl = `${baseClientUrl.replace(/\/+$/, '')}/reset-password?token=${rawToken}`;

  const mailResult = await sendPasswordResetEmail({
    to: user.email,
    name: user.name,
    code,
    resetUrl,
    hasGoogle: Boolean(user.googleId),
  });

  const devPreview =
    !mailResult.sent && env.nodeEnv !== 'production'
      ? {
          code,
          resetUrl,
          note: 'Server chưa cấu hình SMTP/Resend nên hiển thị mã test ở môi trường dev.',
        }
      : undefined;

  return {
    message: genericMessage,
    mailConfigured: mailResult.sent,
    ...(devPreview ? { devPreview } : {}),
  };
};

export const resetPassword = async (params: {
  token?: string;
  email?: string;
  code?: string;
  password: string;
}) => {
  const now = new Date();
  let user = null;

  if (params.token) {
    const tokenHash = sha256(params.token.trim());
    user = await prisma.user.findFirst({
      where: {
        resetTokenHash: tokenHash,
        resetExpiresAt: { gt: now },
      },
    });
    if (!user) {
      throw new AppError('Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn', 400);
    }
  } else if (params.email && params.code) {
    const normalizedEmail = normalizeEmail(params.email);
    const candidate = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!candidate || !candidate.resetCodeHash || !candidate.resetExpiresAt || candidate.resetExpiresAt <= now) {
      throw new AppError('Mã xác nhận không hợp lệ hoặc đã hết hạn', 400);
    }

    if (candidate.resetAttempts >= MAX_RESET_ATTEMPTS) {
      await prisma.user.update({
        where: { id: candidate.id },
        data: {
          resetCodeHash: null,
          resetTokenHash: null,
          resetExpiresAt: null,
          resetAttempts: 0,
        },
      });
      throw new AppError('Bạn đã nhập sai mã quá nhiều lần. Vui lòng yêu cầu gửi lại mã mới.', 400);
    }

    const expectedHash = sha256(`${normalizedEmail}:${params.code.trim()}`);
    const match = crypto.timingSafeEqual(
      Buffer.from(candidate.resetCodeHash, 'hex'),
      Buffer.from(expectedHash, 'hex')
    );

    if (!match) {
      const nextAttempts = candidate.resetAttempts + 1;
      await prisma.user.update({
        where: { id: candidate.id },
        data:
          nextAttempts >= MAX_RESET_ATTEMPTS
            ? {
                resetCodeHash: null,
                resetTokenHash: null,
                resetExpiresAt: null,
                resetAttempts: 0,
              }
            : { resetAttempts: nextAttempts },
      });
      throw new AppError(
        nextAttempts >= MAX_RESET_ATTEMPTS
          ? 'Bạn đã nhập sai mã quá nhiều lần. Vui lòng yêu cầu gửi lại mã mới.'
          : `Mã xác nhận chưa đúng (còn ${MAX_RESET_ATTEMPTS - nextAttempts} lần thử).`,
        400
      );
    }

    user = candidate;
  } else {
    throw new AppError('Thiếu thông tin xác thực để đặt lại mật khẩu', 400);
  }

  const passwordHash = await bcrypt.hash(params.password, 10);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash,
      resetCodeHash: null,
      resetTokenHash: null,
      resetExpiresAt: null,
      resetAttempts: 0,
    },
  });

  return formatAuthResponse(updated);
};

export const loginWithGoogle = async (credential: string) => {
  if (!env.googleClientId) {
    throw new AppError('Chưa cấu hình GOOGLE_CLIENT_ID trên server', 500);
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: env.googleClientId,
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.email) {
    throw new AppError('Không thể xác thực tài khoản Google', 401);
  }

  const { sub: googleId, name, picture } = payload;
  const email = normalizeEmail(payload.email);

  let user = await prisma.user.findFirst({
    where: { OR: [{ googleId }, { email }] },
  });

  if (user) {
    user = await prisma.user.update({
      where: { id: user.id },
      data: {
        googleId: user.googleId || googleId,
        name: user.name || name || null,
        avatarUrl: picture || user.avatarUrl,
      },
    });
  } else {
    user = await prisma.user.create({
      data: {
        email,
        googleId,
        name: name || null,
        avatarUrl: picture || null,
        role: Role.CUSTOMER,
      },
    });
  }

  return formatAuthResponse(user);
};

export const getMe = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, avatarUrl: true },
  });
  if (!user) throw new AppError('Không tìm thấy người dùng', 404);
  return user;
};
