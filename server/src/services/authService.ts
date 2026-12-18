import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { Role } from '@prisma/client';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { signToken } from '../utils/jwt';
import {
  isMailConfigured,
  sendPasswordResetEmail,
  sendRegistrationOtpEmail,
} from './mailService';

const googleClient = new OAuth2Client(env.googleClientId);
const OTP_EXPIRY_MINUTES = 15;
const MAX_OTP_ATTEMPTS = 5;

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const sha256 = (value: string) => crypto.createHash('sha256').update(value).digest('hex');

const serializeUser = (user: {
  id: string;
  email: string;
  name: string | null;
  handle?: string | null;
  bio?: string | null;
  location?: string | null;
  role: Role;
  avatarUrl: string | null;
  coverUrl?: string | null;
  isProfileLocked?: boolean;
  passwordHash?: string | null;
  googleId?: string | null;
  createdAt?: Date;
}) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  handle: user.handle ?? null,
  bio: user.bio ?? null,
  location: user.location ?? null,
  role: user.role,
  avatarUrl: user.avatarUrl,
  coverUrl: user.coverUrl ?? null,
  isProfileLocked: Boolean(user.isProfileLocked),
  hasPassword: Boolean(user.passwordHash),
  hasGoogle: Boolean(user.googleId),
  createdAt: user.createdAt ? user.createdAt.toISOString() : undefined,
});

const formatAuthResponse = (user: {
  id: string;
  email: string;
  name: string | null;
  handle?: string | null;
  bio?: string | null;
  location?: string | null;
  role: Role;
  avatarUrl: string | null;
  coverUrl?: string | null;
  isProfileLocked?: boolean;
  passwordHash?: string | null;
  googleId?: string | null;
  createdAt?: Date;
}) => {
  const token = signToken({
    userId: user.id,
    email: user.email,
    role: user.role,
  });

  return {
    token,
    user: serializeUser(user),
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
        'Tài khoản này đăng ký bằng Google. Vui lòng đăng nhập bằng Google hoặc chọn Quên mật khẩu để nhận OTP tạo mật khẩu.',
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

export const requestRegisterOtp = async (name: string, email: string, password?: string) => {
  const normalizedEmail = normalizeEmail(email);
  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (existing) {
    if (existing.googleId && !existing.passwordHash) {
      throw new AppError(
        'Email này đã liên kết với Google. Vui lòng đăng nhập Google hoặc dùng Quên mật khẩu để nhận OTP đặt mật khẩu.',
        409
      );
    }
    throw new AppError('Email này đã được sử dụng. Vui lòng đăng nhập hoặc khôi phục mật khẩu.', 409);
  }

  if (!isMailConfigured() && env.nodeEnv === 'production') {
    throw new AppError('Hệ thống chưa cấu hình dịch vụ gửi email OTP', 500);
  }

  const cleanName = name.trim();
  const passwordHash = password ? await bcrypt.hash(password, 10) : null;
  const code = String(crypto.randomInt(100000, 1000000));
  const otpHash = sha256(`${normalizedEmail}:${code}`);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await prisma.pendingRegistration.upsert({
    where: { email: normalizedEmail },
    update: {
      name: cleanName,
      ...(passwordHash ? { passwordHash } : {}),
      otpHash,
      expiresAt,
      attempts: 0,
    },
    create: {
      email: normalizedEmail,
      name: cleanName,
      passwordHash: passwordHash || '',
      otpHash,
      expiresAt,
      attempts: 0,
    },
  });

  let mailResult;
  try {
    mailResult = await sendRegistrationOtpEmail({
      to: normalizedEmail,
      name: cleanName,
      code,
    });
  } catch (err) {
    console.error('[Mail Error] Registration OTP failed:', err);
    throw new AppError('Không thể gửi mã OTP tới email lúc này. Vui lòng kiểm tra cấu hình SMTP.', 502);
  }

  const devPreview =
    !mailResult.sent && env.nodeEnv !== 'production'
      ? {
          code,
          note: 'Server chưa cấu hình SMTP/Resend trong server/.env nên hiển thị mã OTP để test ở môi trường dev.',
        }
      : undefined;

  return {
    message: `Mã OTP xác nhận (6 chữ số) đã được gửi tới ${normalizedEmail}.`,
    mailConfigured: mailResult.sent,
    ...(devPreview ? { devPreview } : {}),
  };
};

export const verifyRegisterOtp = async (
  email: string,
  code: string,
  password?: string,
  name?: string
) => {
  const normalizedEmail = normalizeEmail(email);
  const pending = await prisma.pendingRegistration.findUnique({
    where: { email: normalizedEmail },
  });

  const now = new Date();
  if (!pending || pending.expiresAt <= now) {
    if (pending) {
      await prisma.pendingRegistration.delete({ where: { id: pending.id } }).catch(() => {});
    }
    throw new AppError('Mã OTP không tồn tại hoặc đã hết hạn. Vui lòng gửi lại mã mới.', 400);
  }

  if (pending.attempts >= MAX_OTP_ATTEMPTS) {
    await prisma.pendingRegistration.delete({ where: { id: pending.id } }).catch(() => {});
    throw new AppError('Bạn đã nhập sai OTP quá nhiều lần. Vui lòng đăng ký lại để nhận mã mới.', 400);
  }

  const expectedHash = sha256(`${normalizedEmail}:${code.trim()}`);
  const match = crypto.timingSafeEqual(
    Buffer.from(pending.otpHash, 'hex'),
    Buffer.from(expectedHash, 'hex')
  );

  if (!match) {
    const nextAttempts = pending.attempts + 1;
    if (nextAttempts >= MAX_OTP_ATTEMPTS) {
      await prisma.pendingRegistration.delete({ where: { id: pending.id } }).catch(() => {});
      throw new AppError('Bạn đã nhập sai OTP quá nhiều lần. Vui lòng yêu cầu gửi lại mã mới.', 400);
    }

    await prisma.pendingRegistration.update({
      where: { id: pending.id },
      data: { attempts: nextAttempts },
    });
    throw new AppError(
      `Mã OTP chưa chính xác (còn ${MAX_OTP_ATTEMPTS - nextAttempts} lần thử).`,
      400
    );
  }

  const finalPasswordHash = password
    ? await bcrypt.hash(password, 10)
    : pending.passwordHash;
  if (!finalPasswordHash) {
    throw new AppError('Vui lòng nhập mật khẩu (tối thiểu 6 ký tự) để tạo tài khoản', 400);
  }
  const finalName = name?.trim() || pending.name;

  const user = await prisma.$transaction(async (tx) => {
    const alreadyCreated = await tx.user.findUnique({ where: { email: normalizedEmail } });
    if (alreadyCreated) {
      await tx.pendingRegistration.delete({ where: { id: pending.id } }).catch(() => {});
      throw new AppError('Email này đã được đăng ký trước đó. Vui lòng đăng nhập.', 409);
    }

    const created = await tx.user.create({
      data: {
        email: normalizedEmail,
        name: finalName,
        passwordHash: finalPasswordHash,
        role: Role.CUSTOMER,
      },
    });

    await tx.pendingRegistration.delete({ where: { id: pending.id } });
    return created;
  });

  return formatAuthResponse(user);
};

export const forgotPassword = async (email: string) => {
  const normalizedEmail = normalizeEmail(email);
  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

  if (!isMailConfigured() && env.nodeEnv === 'production') {
    throw new AppError('Hệ thống chưa cấu hình dịch vụ gửi email OTP', 500);
  }

  const genericMessage =
    'Nếu email tồn tại trong hệ thống, mã OTP 6 chữ số khôi phục tài khoản đã được gửi tới hộp thư của bạn.';

  if (!user) {
    return {
      message: genericMessage,
      mailConfigured: isMailConfigured(),
    };
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const resetCodeHash = sha256(`${normalizedEmail}:${code}`);
  const resetExpiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      resetCodeHash,
      resetExpiresAt,
      resetAttempts: 0,
    },
  });

  let mailResult;
  try {
    mailResult = await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      code,
      hasGoogle: Boolean(user.googleId),
    });
  } catch (err) {
    console.error('[Mail Error] Forgot password OTP failed:', err);
    throw new AppError('Không thể gửi mã OTP tới email lúc này. Vui lòng kiểm tra cấu hình SMTP.', 502);
  }

  const devPreview =
    !mailResult.sent && env.nodeEnv !== 'production'
      ? {
          code,
          note: 'Server chưa cấu hình SMTP/Resend trong server/.env nên hiển thị mã OTP để test ở môi trường dev.',
        }
      : undefined;

  return {
    message: genericMessage,
    mailConfigured: mailResult.sent,
    ...(devPreview ? { devPreview } : {}),
  };
};

export const resetPassword = async (email: string, code: string, password: string) => {
  const normalizedEmail = normalizeEmail(email);
  const candidate = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  const now = new Date();

  if (!candidate || !candidate.resetCodeHash || !candidate.resetExpiresAt || candidate.resetExpiresAt <= now) {
    throw new AppError('Mã OTP không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu mã mới.', 400);
  }

  if (candidate.resetAttempts >= MAX_OTP_ATTEMPTS) {
    await prisma.user.update({
      where: { id: candidate.id },
      data: {
        resetCodeHash: null,
        resetExpiresAt: null,
        resetAttempts: 0,
      },
    });
    throw new AppError('Bạn đã nhập sai OTP quá nhiều lần. Vui lòng yêu cầu gửi lại mã mới.', 400);
  }

  const expectedHash = sha256(`${normalizedEmail}:${code.trim()}`);
  const match = crypto.timingSafeEqual(
    Buffer.from(candidate.resetCodeHash, 'hex'),
    Buffer.from(expectedHash, 'hex')
  );

  if (!match) {
    const nextAttempts = candidate.resetAttempts + 1;
    await prisma.user.update({
      where: { id: candidate.id },
      data:
        nextAttempts >= MAX_OTP_ATTEMPTS
          ? {
              resetCodeHash: null,
              resetExpiresAt: null,
              resetAttempts: 0,
            }
          : { resetAttempts: nextAttempts },
    });
    throw new AppError(
      nextAttempts >= MAX_OTP_ATTEMPTS
        ? 'Bạn đã nhập sai OTP quá nhiều lần. Vui lòng yêu cầu gửi lại mã mới.'
        : `Mã OTP chưa đúng (còn ${MAX_OTP_ATTEMPTS - nextAttempts} lần thử).`,
      400
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const updated = await prisma.user.update({
    where: { id: candidate.id },
    data: {
      passwordHash,
      resetCodeHash: null,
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
    select: {
      id: true,
      email: true,
      name: true,
      handle: true,
      bio: true,
      location: true,
      role: true,
      avatarUrl: true,
      coverUrl: true,
      isProfileLocked: true,
      passwordHash: true,
      googleId: true,
      createdAt: true,
    },
  });
  if (!user) throw new AppError('Không tìm thấy người dùng', 404);
  return serializeUser(user);
};

export const updateProfile = async (
  userId: string,
  payload: {
    name?: string;
    handle?: string;
    bio?: string;
    location?: string;
    avatarUrl?: string;
    coverUrl?: string;
    isProfileLocked?: boolean;
  }
) => {
  const current = await prisma.user.findUnique({ where: { id: userId } });
  if (!current) throw new AppError('Không tìm thấy người dùng', 404);

  let nextHandle = current.handle;
  if (payload.handle !== undefined) {
    const cleaned = payload.handle.trim().toLowerCase().replace(/^@+/, '');
    if (!cleaned) {
      nextHandle = null;
    } else {
      const conflict = await prisma.user.findFirst({
        where: { handle: cleaned, NOT: { id: userId } },
      });
      if (conflict) {
        throw new AppError(`Handle @${cleaned} đã có người sử dụng`, 409);
      }
      nextHandle = cleaned;
    }
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
      ...(payload.handle !== undefined ? { handle: nextHandle } : {}),
      ...(payload.bio !== undefined ? { bio: payload.bio.trim() || null } : {}),
      ...(payload.location !== undefined ? { location: payload.location.trim() || null } : {}),
      ...(payload.avatarUrl !== undefined ? { avatarUrl: payload.avatarUrl.trim() || null } : {}),
      ...(payload.coverUrl !== undefined ? { coverUrl: payload.coverUrl.trim() || null } : {}),
      ...(payload.isProfileLocked !== undefined ? { isProfileLocked: payload.isProfileLocked } : {}),
    },
  });

  return serializeUser(updated);
};

export const getPublicProfile = async (identifier: string, viewerUserId?: string) => {
  const clean = identifier.trim().replace(/^@+/, '');
  if (!clean) throw new AppError('Không tìm thấy hồ sơ người dùng', 404);

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ handle: clean.toLowerCase() }, { id: clean }],
    },
    select: {
      id: true,
      name: true,
      handle: true,
      bio: true,
      location: true,
      role: true,
      avatarUrl: true,
      coverUrl: true,
      isProfileLocked: true,
      createdAt: true,
    },
  });

  if (!user) throw new AppError('Không tìm thấy hồ sơ người dùng', 404);

  const isOwner = Boolean(viewerUserId && viewerUserId === user.id);
  if (user.isProfileLocked && !isOwner) {
    return {
      id: user.id,
      name: user.name || 'Thành viên Kodexi',
      handle: user.handle,
      role: user.role,
      isProfileLocked: true,
      locked: true,
      isOwner: false,
      avatarUrl: null,
      coverUrl: null,
      bio: null,
      location: null,
      feedbackCount: 0,
      recentFeedbacks: [],
      createdAt: user.createdAt.toISOString(),
    };
  }

  const [feedbackCount, recentFeedbacks] = await Promise.all([
    prisma.feedback.count({ where: { userId: user.id } }),
    prisma.feedback.findMany({
      where: { userId: user.id },
      take: 6,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        targetType: true,
        parentId: true,
        rating: true,
        comment: true,
        createdAt: true,
        product: { select: { title: true, slug: true, category: true } },
        post: { select: { title: true, slug: true } },
      },
    }),
  ]);

  return {
    id: user.id,
    name: user.name,
    handle: user.handle,
    bio: user.bio,
    location: user.location,
    role: user.role,
    avatarUrl: user.avatarUrl,
    coverUrl: user.coverUrl,
    isProfileLocked: user.isProfileLocked,
    locked: false,
    isOwner,
    feedbackCount,
    recentFeedbacks,
    createdAt: user.createdAt.toISOString(),
  };
};

export const changePassword = async (
  userId: string,
  currentPassword: string | undefined,
  newPassword: string
) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError('Không tìm thấy người dùng', 404);

  if (user.passwordHash) {
    if (!currentPassword) {
      throw new AppError('Vui lòng nhập mật khẩu hiện tại để đổi mật khẩu', 400);
    }
    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Mật khẩu hiện tại không chính xác', 401);
    }
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  return { message: 'Cập nhật mật khẩu thành công' };
};

export const getUserLibrary = async (userId: string, email: string) => {
  const normalizedEmail = normalizeEmail(email);

  const [orders, freeProducts] = await Promise.all([
    prisma.order.findMany({
      where: {
        OR: [{ userId }, { customerEmail: normalizedEmail }],
      },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            category: true,
            tagline: true,
            thumbnailUrl: true,
            price: true,
            version: true,
            downloadUrl: true,
            previewUrl: true,
            demoUrl: true,
            techStack: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.findMany({
      where: { isPublished: true, price: 0 },
      select: {
        id: true,
        title: true,
        slug: true,
        category: true,
        tagline: true,
        thumbnailUrl: true,
        price: true,
        version: true,
        downloadUrl: true,
        previewUrl: true,
        demoUrl: true,
        techStack: true,
      },
      orderBy: { downloadCount: 'desc' },
      take: 12,
    }),
  ]);

  return { orders, freeProducts };
};
