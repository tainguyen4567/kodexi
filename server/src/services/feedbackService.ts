import { FeedbackTargetType, OrderStatus } from '@prisma/client';
import { prisma } from '../config/db';
import { AppError } from '../utils/AppError';
import { CACHE_KEYS, cacheDelete, cacheGetOrSet } from '../utils/cache';

const feedbackUserSelect = {
  id: true,
  name: true,
  handle: true,
  avatarUrl: true,
  role: true,
} as const;

export interface FeedbackSummaryPayload {
  items: Array<{
    id: string;
    targetType: FeedbackTargetType;
    productId: string | null;
    postId: string | null;
    rating: number;
    comment: string;
    isVerifiedBuyer: boolean;
    createdAt: Date;
    user: {
      id: string;
      name: string | null;
      handle: string | null;
      avatarUrl: string | null;
      role: string;
    };
  }>;
  totalCount: number;
  averageRating: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export const listFeedbacks = async (
  targetType: FeedbackTargetType,
  targetId: string
): Promise<FeedbackSummaryPayload> => {
  const cacheKey = CACHE_KEYS.feedbackByTarget(targetType, targetId);

  return cacheGetOrSet(cacheKey, 30, async () => {
    const where =
      targetType === FeedbackTargetType.PRODUCT
        ? { targetType, productId: targetId }
        : { targetType, postId: targetId };

    const items = await prisma.feedback.findMany({
      where,
      include: { user: { select: feedbackUserSelect } },
      orderBy: { createdAt: 'desc' },
    });

    const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    let sum = 0;
    for (const item of items) {
      sum += item.rating;
      const star = Math.min(5, Math.max(1, item.rating)) as 1 | 2 | 3 | 4 | 5;
      distribution[star] += 1;
    }

    const totalCount = items.length;
    const averageRating = totalCount > 0 ? Math.round((sum / totalCount) * 10) / 10 : 0;

    return {
      items,
      totalCount,
      averageRating,
      distribution,
    };
  });
};

export const createFeedback = async (
  userId: string,
  userEmail: string,
  payload: {
    targetType: FeedbackTargetType;
    targetId: string;
    rating: number;
    comment: string;
  }
) => {
  const { targetType, targetId, rating, comment } = payload;
  let isVerifiedBuyer = false;

  if (targetType === FeedbackTargetType.PRODUCT) {
    const product = await prisma.product.findUnique({
      where: { id: targetId },
      select: { id: true, price: true },
    });
    if (!product) {
      throw new AppError('Không tìm thấy sản phẩm hoặc game để đánh giá', 404);
    }

    const [paidOrder, freeLead] = await Promise.all([
      prisma.order.findFirst({
        where: {
          productId: targetId,
          status: OrderStatus.PAID,
          OR: [{ userId }, { customerEmail: userEmail.toLowerCase() }],
        },
        select: { id: true },
      }),
      product.price === 0
        ? prisma.subscriber.findFirst({
            where: {
              productId: targetId,
              email: userEmail.toLowerCase(),
            },
            select: { id: true },
          })
        : Promise.resolve(null),
    ]);

    isVerifiedBuyer = Boolean(paidOrder || freeLead);
  } else {
    const post = await prisma.post.findUnique({
      where: { id: targetId },
      select: { id: true },
    });
    if (!post) {
      throw new AppError('Không tìm thấy bài viết để bình luận', 404);
    }
  }

  const created = await prisma.feedback.create({
    data: {
      targetType,
      productId: targetType === FeedbackTargetType.PRODUCT ? targetId : null,
      postId: targetType === FeedbackTargetType.POST ? targetId : null,
      userId,
      rating,
      comment: comment.trim(),
      isVerifiedBuyer,
    },
    include: { user: { select: feedbackUserSelect } },
  });

  await cacheDelete([CACHE_KEYS.feedbackByTarget(targetType, targetId)]);
  return created;
};

export const deleteFeedback = async (feedbackId: string, userId: string, role: string) => {
  const existing = await prisma.feedback.findUnique({
    where: { id: feedbackId },
    select: { id: true, userId: true, targetType: true, productId: true, postId: true },
  });
  if (!existing) {
    throw new AppError('Không tìm thấy đánh giá', 404);
  }
  if (existing.userId !== userId && role !== 'ADMIN') {
    throw new AppError('Bạn không có quyền xóa đánh giá này', 403);
  }

  await prisma.feedback.delete({ where: { id: feedbackId } });

  const targetId =
    existing.targetType === FeedbackTargetType.PRODUCT ? existing.productId : existing.postId;
  if (targetId) {
    await cacheDelete([CACHE_KEYS.feedbackByTarget(existing.targetType, targetId)]);
  }
};
