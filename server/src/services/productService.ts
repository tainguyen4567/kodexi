import { Prisma } from '@prisma/client';
import { prisma } from '../config/db';
import { AppError } from '../utils/AppError';
import { CACHE_KEYS, cacheDelete, cacheGetOrSet } from '../utils/cache';
import { toSlug } from '../utils/slug';

const publicProductSelect = {
  id: true,
  title: true,
  slug: true,
  tagline: true,
  description: true,
  price: true,
  originalPrice: true,
  isFree: true,
  thumbnailUrl: true,
  previewUrl: true,
  techStack: true,
  features: true,
  version: true,
  downloadCount: true,
  isPublished: true,
  createdAt: true,
} as const;

export const listProducts = async (includeUnpublished = false) => {
  if (!includeUnpublished) {
    return cacheGetOrSet(CACHE_KEYS.PUBLIC_PRODUCTS, 45, () =>
      prisma.product.findMany({
        where: { isPublished: true },
        select: publicProductSelect,
        orderBy: { createdAt: 'desc' },
      })
    );
  }

  return prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
  });
};

export const getProductBySlug = async (slug: string) => {
  return cacheGetOrSet(CACHE_KEYS.productBySlug(slug), 30, async () => {
    const product = await prisma.product.findUnique({
      where: { slug },
      select: publicProductSelect,
    });
    if (!product) throw new AppError('Không tìm thấy sản phẩm', 404);
    return product;
  });
};

export const createProduct = async (data: Prisma.ProductCreateInput & { slug?: string }) => {
  const slug = data.slug ? toSlug(data.slug) : toSlug(data.title);
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) throw new AppError('Slug sản phẩm đã tồn tại', 409);

  const created = await prisma.product.create({
    data: {
      ...data,
      slug,
      isFree: data.price === 0 ? true : Boolean(data.isFree),
      thumbnailUrl: data.thumbnailUrl || null,
      previewUrl: data.previewUrl || null,
    },
  });
  await cacheDelete([CACHE_KEYS.PUBLIC_PRODUCTS, CACHE_KEYS.PUBLIC_HOME]);
  return created;
};

export const updateProduct = async (
  id: string,
  data: Partial<Prisma.ProductUpdateInput> & { price?: number }
) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy sản phẩm', 404);

  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...data,
      isFree: typeof data.price === 'number' ? data.price === 0 : undefined,
    },
  });
  await cacheDelete([
    CACHE_KEYS.PUBLIC_PRODUCTS,
    CACHE_KEYS.PUBLIC_HOME,
    CACHE_KEYS.productBySlug(existing.slug),
  ]);
  return updated;
};

export const deleteProduct = async (id: string) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy sản phẩm', 404);
  const deleted = await prisma.product.delete({ where: { id } });
  await cacheDelete([
    CACHE_KEYS.PUBLIC_PRODUCTS,
    CACHE_KEYS.PUBLIC_HOME,
    CACHE_KEYS.productBySlug(existing.slug),
  ]);
  return deleted;
};
