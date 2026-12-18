import { NextFunction, Request, Response } from 'express';
import { Role } from '@prisma/client';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import { verifyToken } from '../utils/jwt';

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Vui lòng đăng nhập để tiếp tục', 401);
  }

  const token = authHeader.split(' ')[1];
  try {
    req.user = verifyToken(token);
    next();
  } catch {
    throw new AppError('Phiên đăng nhập hết hạn hoặc không hợp lệ', 401);
  }
};

export const optionalAuthenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      req.user = verifyToken(token);
    } catch {
      // Ignore expired/invalid token for optional auth
    }
  }
  next();
};

export const requireAdmin = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (!req.user || req.user.role !== 'ADMIN') {
    throw new AppError('Bạn không có quyền thực hiện thao tác này', 403);
  }
  next();
};

/**
 * Allows either an authenticated ADMIN JWT or a valid x-cron-secret header for scheduled jobs.
 */
export const authenticateAdminOrCron = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  const cronHeader = req.headers['x-cron-secret'];
  if (env.cronSecret && typeof cronHeader === 'string' && cronHeader === env.cronSecret) {
    const admin = await prisma.user.findFirst({
      where: { role: Role.ADMIN },
      select: { id: true, email: true, role: true },
      orderBy: { createdAt: 'asc' },
    });
    if (!admin) {
      next(new AppError('Không tìm thấy tài khoản ADMIN để gán tác giả', 500));
      return;
    }
    req.user = { userId: admin.id, email: admin.email, role: admin.role };
    next();
    return;
  }

  try {
    authenticate(req, _res, () => {
      requireAdmin(req, _res, next);
    });
  } catch (err) {
    next(err);
  }
};
