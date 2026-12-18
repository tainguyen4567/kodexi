import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';

interface RateLimitOptions {
  windowMs: number;
  max: number;
  message: string;
}

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Simple in-memory per-IP rate limiter for sensitive auth endpoints.
 */
export const createRateLimiter = ({ windowMs, max, message }: RateLimitOptions) => {
  const buckets = new Map<string, Bucket>();

  return (req: Request, _res: Response, next: NextFunction): void => {
    const now = Date.now();
    if (buckets.size > 2000) {
      for (const [key, entry] of buckets.entries()) {
        if (entry.resetAt <= now) buckets.delete(key);
      }
    }

    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const existing = buckets.get(ip);

    if (!existing || existing.resetAt <= now) {
      buckets.set(ip, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (existing.count >= max) {
      next(new AppError(message, 429));
      return;
    }

    existing.count += 1;
    next();
  };
};
