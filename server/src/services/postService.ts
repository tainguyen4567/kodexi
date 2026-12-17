import { PostStatus } from '@prisma/client';
import { prisma } from '../config/db';
import { AppError } from '../utils/AppError';
import { toSlug } from '../utils/slug';

export const listPosts = async (includeDrafts = false) => {
  return prisma.post.findMany({
    where: includeDrafts ? {} : { status: PostStatus.PUBLISHED },
    include: {
      author: { select: { id: true, name: true, avatarUrl: true } },
      affiliateLink: { select: { id: true, code: true, name: true, description: true, category: true } },
    },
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

  await prisma.post.update({
    where: { id: post.id },
    data: { views: { increment: 1 } },
  });

  return post;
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

  return prisma.post.create({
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

  return prisma.post.update({
    where: { id },
    data: {
      ...data,
      publishedAt:
        data.status === PostStatus.PUBLISHED && !existing.publishedAt
          ? new Date()
          : existing.publishedAt,
    },
  });
};

export const deletePost = async (id: string) => {
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy bài viết', 404);
  return prisma.post.delete({ where: { id } });
};
