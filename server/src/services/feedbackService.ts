import { FeedbackTargetType, OrderStatus } from '@prisma/client';
import { prisma } from '../config/db';
import { AppError } from '../utils/AppError';
import { CACHE_KEYS, cacheDelete, cacheGetOrSet } from '../utils/cache';
import { moderateComment, precheckCommentFast } from './aiModerationService';

function queueBackgroundAiAudit(
  feedbackId: string,
  comment: string,
  targetType: FeedbackTargetType,
  targetId: string
): void {
  void (async () => {
    try {
      const verdict = await moderateComment(comment);
      if (!verdict.allowed) {
        await prisma.feedback.delete({ where: { id: feedbackId } }).catch(() => {});
        await cacheDelete([CACHE_KEYS.feedbackByTarget(targetType, targetId), CACHE_KEYS.PUBLIC_HOME]);
      }
    } catch {
      // Ignore background audit network failures
    }
  })();
}

const feedbackUserSelect = {
  id: true,
  name: true,
  handle: true,
  avatarUrl: true,
  role: true,
} as const;

export interface SerializedFeedbackUser {
  id: string;
  name: string | null;
  handle: string | null;
  avatarUrl: string | null;
  role: string;
}

export interface SerializedFeedbackReply {
  id: string;
  targetType: FeedbackTargetType;
  productId: string | null;
  postId: string | null;
  parentId: string | null;
  rating: number;
  comment: string;
  isVerifiedBuyer: boolean;
  isEdited: boolean;
  createdAt: Date;
  updatedAt: Date;
  user: SerializedFeedbackUser;
}

export interface SerializedFeedbackItem extends SerializedFeedbackReply {
  replies: SerializedFeedbackReply[];
}

export interface FeedbackSummaryPayload {
  items: SerializedFeedbackItem[];
  totalCount: number;
  discussionCount: number;
  averageRating: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

const formatEntry = (entry: {
  id: string;
  targetType: FeedbackTargetType;
  productId: string | null;
  postId: string | null;
  parentId: string | null;
  rating: number;
  comment: string;
  isVerifiedBuyer: boolean;
  createdAt: Date;
  updatedAt: Date;
  user: SerializedFeedbackUser;
}): SerializedFeedbackReply => ({
  id: entry.id,
  targetType: entry.targetType,
  productId: entry.productId,
  postId: entry.postId,
  parentId: entry.parentId,
  rating: entry.rating,
  comment: entry.comment,
  isVerifiedBuyer: entry.isVerifiedBuyer,
  isEdited: entry.updatedAt.getTime() - entry.createdAt.getTime() > 2000,
  createdAt: entry.createdAt,
  updatedAt: entry.updatedAt,
  user: entry.user,
});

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

    const allEntries = await prisma.feedback.findMany({
      where,
      include: { user: { select: feedbackUserSelect } },
      orderBy: { createdAt: 'desc' },
    });

    const repliesByParent = new Map<string, SerializedFeedbackReply[]>();
    const topLevel: SerializedFeedbackItem[] = [];

    // Populate reply buckets in ascending chronological order
    for (let idx = allEntries.length - 1; idx >= 0; idx--) {
      const entry = allEntries[idx];
      if (entry.parentId) {
        const list = repliesByParent.get(entry.parentId) || [];
        list.push(formatEntry(entry));
        repliesByParent.set(entry.parentId, list);
      }
    }

    const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    let sum = 0;
    for (const entry of allEntries) {
      if (entry.parentId) continue;
      sum += entry.rating;
      const star = Math.min(5, Math.max(1, entry.rating)) as 1 | 2 | 3 | 4 | 5;
      distribution[star] += 1;

      topLevel.push({
        ...formatEntry(entry),
        replies: repliesByParent.get(entry.id) || [],
      });
    }

    const totalCount = topLevel.length;
    const averageRating = totalCount > 0 ? Math.round((sum / totalCount) * 10) / 10 : 0;

    return {
      items: topLevel,
      totalCount,
      discussionCount: allEntries.length,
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
    parentId?: string | null;
    rating?: number;
    comment: string;
  }
) => {
  const { targetType, targetId, parentId, comment } = payload;
  const rating = payload.rating ?? 5;

  // Instant <1ms rule & cache gate so submitting replies feels instantaneous
  const fastCheck = precheckCommentFast(comment);
  if (!fastCheck.allowed) {
    throw new AppError(
      `Bình luận chưa phù hợp với tiêu chuẩn cộng đồng: ${
        fastCheck.reason || 'Vui lòng sử dụng ngôn từ lịch sự, tôn trọng.'
      }`,
      400
    );
  }

  let resolvedParentId: string | null = null;
  if (parentId) {
    const parent = await prisma.feedback.findUnique({
      where: { id: parentId },
      select: { id: true, targetType: true, productId: true, postId: true, parentId: true },
    });
    const sameTarget =
      parent &&
      parent.targetType === targetType &&
      ((targetType === FeedbackTargetType.PRODUCT && parent.productId === targetId) ||
        (targetType === FeedbackTargetType.POST && parent.postId === targetId));
    if (!sameTarget) {
      throw new AppError('Không tìm thấy bình luận gốc để trả lời', 404);
    }
    // Keep reply threads cleanly one level deep under the root review
    resolvedParentId = parent.parentId || parent.id;
  }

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
      parentId: resolvedParentId,
      userId,
      rating: resolvedParentId ? 5 : rating,
      comment: comment.trim(),
      isVerifiedBuyer,
    },
    include: { user: { select: feedbackUserSelect } },
  });

  await cacheDelete([
    CACHE_KEYS.feedbackByTarget(targetType, targetId),
    ...(resolvedParentId ? [] : [CACHE_KEYS.PUBLIC_HOME]),
  ]);

  if (fastCheck.source !== 'cache') {
    queueBackgroundAiAudit(created.id, created.comment, targetType, targetId);
  }

  return formatEntry(created);
};

export const updateFeedback = async (
  feedbackId: string,
  userId: string,
  payload: { comment: string; rating?: number }
) => {
  const existing = await prisma.feedback.findUnique({
    where: { id: feedbackId },
    select: {
      id: true,
      userId: true,
      targetType: true,
      productId: true,
      postId: true,
      parentId: true,
      rating: true,
    },
  });

  if (!existing) {
    throw new AppError('Không tìm thấy bình luận', 404);
  }
  if (existing.userId !== userId) {
    throw new AppError('Bạn chỉ có thể chỉnh sửa bình luận của chính mình', 403);
  }

  const fastCheck = precheckCommentFast(payload.comment);
  if (!fastCheck.allowed) {
    throw new AppError(
      `Nội dung chỉnh sửa chưa phù hợp với tiêu chuẩn cộng đồng: ${
        fastCheck.reason || 'Vui lòng sử dụng ngôn từ lịch sự, tôn trọng.'
      }`,
      400
    );
  }

  const updated = await prisma.feedback.update({
    where: { id: feedbackId },
    data: {
      comment: payload.comment.trim(),
      rating:
        !existing.parentId && typeof payload.rating === 'number'
          ? payload.rating
          : existing.rating,
    },
    include: { user: { select: feedbackUserSelect } },
  });

  const targetId =
    existing.targetType === FeedbackTargetType.PRODUCT ? existing.productId : existing.postId;
  if (targetId) {
    await cacheDelete([CACHE_KEYS.feedbackByTarget(existing.targetType, targetId), CACHE_KEYS.PUBLIC_HOME]);
    if (fastCheck.source !== 'cache') {
      queueBackgroundAiAudit(updated.id, updated.comment, existing.targetType, targetId);
    }
  }

  return formatEntry(updated);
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
    await cacheDelete([CACHE_KEYS.feedbackByTarget(existing.targetType, targetId), CACHE_KEYS.PUBLIC_HOME]);
  }
};
