import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { Role } from '@prisma/client';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { signToken } from '../utils/jwt';

const googleClient = new OAuth2Client(env.googleClientId);

export const login = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.passwordHash) {
    throw new AppError('Email hoặc mật khẩu không chính xác', 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Email hoặc mật khẩu không chính xác', 401);
  }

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

  const { sub: googleId, email, name, picture } = payload;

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

export const getMe = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, role: true, avatarUrl: true },
  });
  if (!user) throw new AppError('Không tìm thấy người dùng', 404);
  return user;
};
