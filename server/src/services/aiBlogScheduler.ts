import { Role } from '@prisma/client';
import { prisma } from '../config/db';
import { env } from '../config/env';
import { syncAiBlogPosts } from './geminiBlogService';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

function getDelayUntilHourMs(targetHour: number): number {
  const hour = Number.isFinite(targetHour) ? Math.min(Math.max(Math.floor(targetHour), 0), 23) : 7;
  const now = new Date();
  const next = new Date(now);
  next.setHours(hour, 0, 0, 0);
  if (next.getTime() <= now.getTime()) {
    next.setTime(next.getTime() + ONE_DAY_MS);
  }
  return next.getTime() - now.getTime();
}

async function runScheduledSync(): Promise<void> {
  try {
    const admin = await prisma.user.findFirst({
      where: { role: Role.ADMIN },
      select: { id: true },
      orderBy: { createdAt: 'asc' },
    });
    if (!admin) {
      console.warn('[AI Blog Cron] Không tìm thấy tài khoản ADMIN để gán tác giả.');
      return;
    }

    const result = await syncAiBlogPosts({
      authorId: admin.id,
      topic: 'all',
      limit: 2,
      autoPublish: env.aiAutoPublish,
    });
    console.log(
      `[AI Blog Cron] Đã quét ${result.scannedCount} tin, tạo ${result.createdCount} bài (${result.statusUsed}).`
    );
  } catch (err) {
    console.error('[AI Blog Cron] Lỗi đồng bộ tin tự động:', err);
  }
}

/**
 * Starts a lightweight daily scheduler for AI blog news sync when AI_CRON_ENABLED=true.
 */
export function startAiBlogScheduler(): void {
  if (!env.aiCronEnabled) return;
  if (!env.geminiApiKey) {
    console.warn('[AI Blog Cron] AI_CRON_ENABLED=true nhưng chưa có GEMINI_API_KEY.');
    return;
  }

  const scheduleNext = () => {
    const delayMs = getDelayUntilHourMs(env.aiCronHour);
    const timer = setTimeout(async () => {
      await runScheduledSync();
      scheduleNext();
    }, delayMs);
    timer.unref();
  };

  scheduleNext();
  console.log(`🤖 AI Blog Scheduler đã bật (chạy mỗi ngày lúc ${env.aiCronHour}:00)`);
}
