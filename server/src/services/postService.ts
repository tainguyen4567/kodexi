import { PostStatus } from '@prisma/client';
import { prisma } from '../config/db';
import { AppError } from '../utils/AppError';
import { CACHE_KEYS, cacheDelete, cacheGetOrSet } from '../utils/cache';
import { toSlug } from '../utils/slug';

const postSummarySelect = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  coverImage: true,
  sourceUrl: true,
  isAiGenerated: true,
  tags: true,
  status: true,
  views: true,
  readingTime: true,
  publishedAt: true,
  createdAt: true,
  author: { select: { id: true, name: true, avatarUrl: true } },
  affiliateLink: { select: { id: true, code: true, name: true, description: true, category: true } },
} as const;

export const listPosts = async (includeDrafts = false) => {
  if (!includeDrafts) {
    return cacheGetOrSet(CACHE_KEYS.PUBLIC_POSTS, 45, () =>
      prisma.post.findMany({
        where: { status: PostStatus.PUBLISHED },
        select: postSummarySelect,
        orderBy: { createdAt: 'desc' },
      })
    );
  }

  return prisma.post.findMany({
    select: postSummarySelect,
    orderBy: { createdAt: 'desc' },
  });
};

export const getPostBySlug = async (slug: string) => {
  const post = await prisma.post.findUnique({
    where: { slug },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true } },
      affiliateLink: { select: { id: true, code: true, name: true, description: true, category: true } },
    },
  });
  if (!post) throw new AppError('Không tìm thấy bài viết', 404);

  // Increment view count asynchronously so it does not delay the HTTP response
  void prisma.post
    .update({
      where: { id: post.id },
      data: { views: { increment: 1 } },
    })
    .catch(() => {});

  return { ...post, views: post.views + 1 };
};

export const createPost = async (
  authorId: string,
  data: {
    title: string;
    slug?: string;
    excerpt?: string;
    content: string;
    coverImage?: string | null;
    sourceUrl?: string | null;
    tags: string[];
    status: PostStatus;
    readingTime: number;
    affiliateId?: string | null;
  }
) => {
  const slug = data.slug ? toSlug(data.slug) : toSlug(data.title);
  const existing = await prisma.post.findUnique({ where: { slug } });
  if (existing) throw new AppError('Slug bài viết đã tồn tại', 409);

  const created = await prisma.post.create({
    data: {
      ...data,
      slug,
      coverImage: data.coverImage || null,
      sourceUrl: data.sourceUrl || null,
      affiliateId: data.affiliateId || null,
      authorId,
      publishedAt: data.status === PostStatus.PUBLISHED ? new Date() : null,
    },
  });
  await cacheDelete([CACHE_KEYS.PUBLIC_POSTS, CACHE_KEYS.PUBLIC_HOME]);
  return created;
};

export const updatePost = async (
  id: string,
  data: Partial<{
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    coverImage: string | null;
    tags: string[];
    status: PostStatus;
    readingTime: number;
    affiliateId: string | null;
  }>
) => {
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy bài viết', 404);

  const updated = await prisma.post.update({
    where: { id },
    data: {
      ...data,
      publishedAt:
        data.status === PostStatus.PUBLISHED && !existing.publishedAt
          ? new Date()
          : existing.publishedAt,
    },
  });
  await cacheDelete([CACHE_KEYS.PUBLIC_POSTS, CACHE_KEYS.PUBLIC_HOME]);
  return updated;
};

export const deletePost = async (id: string) => {
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy bài viết', 404);
  const deleted = await prisma.post.delete({ where: { id } });
  await cacheDelete([CACHE_KEYS.PUBLIC_POSTS, CACHE_KEYS.PUBLIC_HOME]);
  return deleted;
};
