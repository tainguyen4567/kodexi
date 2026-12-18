import { Prisma, ProductCategory } from '@prisma/client';
import { prisma } from '../config/db';
import { AppError } from '../utils/AppError';
import { CACHE_KEYS, cacheDelete, cacheGetOrSet } from '../utils/cache';
import { toSlug } from '../utils/slug';

const publicProductSelect = {
  id: true,
  title: true,
  slug: true,
  category: true,
  tagline: true,
  description: true,
  price: true,
  originalPrice: true,
  isFree: true,
  thumbnailUrl: true,
  previewUrl: true,
  demoUrl: true,
  downloadUrl: true,
  techStack: true,
  features: true,
  version: true,
  downloadCount: true,
  isPublished: true,
  createdAt: true,
} as const;

const productCacheKeys = (slug?: string): string[] => [
  CACHE_KEYS.PUBLIC_PRODUCTS,
  CACHE_KEYS.PUBLIC_SOURCE_CODES,
  CACHE_KEYS.PUBLIC_GAMES,
  CACHE_KEYS.PUBLIC_HOME,
  ...(slug ? [CACHE_KEYS.productBySlug(slug)] : []),
];

export const listProducts = async (includeUnpublished = false, category?: ProductCategory) => {
  if (!includeUnpublished) {
    const cacheKey =
      category === ProductCategory.GAME
        ? CACHE_KEYS.PUBLIC_GAMES
        : category === ProductCategory.SOURCE_CODE
          ? CACHE_KEYS.PUBLIC_SOURCE_CODES
          : CACHE_KEYS.PUBLIC_PRODUCTS;

    return cacheGetOrSet(cacheKey, 45, () =>
      prisma.product.findMany({
        where: {
          isPublished: true,
          ...(category ? { category } : {}),
        },
        select: publicProductSelect,
        orderBy: { createdAt: 'desc' },
      })
    );
  }

  return prisma.product.findMany({
    where: category ? { category } : {},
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

export const createProduct = async (
  data: Prisma.ProductCreateInput & {
    slug?: string;
    demoUrl?: string | null;
    downloadUrl?: string | null;
    storageKey?: string | null;
  }
) => {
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
      demoUrl: data.demoUrl || null,
      downloadUrl: data.downloadUrl || null,
      storageKey: data.storageKey || null,
    },
  });
  await cacheDelete(productCacheKeys());
  return created;
};

export const updateProduct = async (
  id: string,
  data: Partial<Prisma.ProductUpdateInput> & {
    price?: number;
    demoUrl?: string | null;
    downloadUrl?: string | null;
    storageKey?: string | null;
  }
) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy sản phẩm', 404);

  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...data,
      isFree: typeof data.price === 'number' ? data.price === 0 : undefined,
      thumbnailUrl: data.thumbnailUrl === '' ? null : data.thumbnailUrl,
      previewUrl: data.previewUrl === '' ? null : data.previewUrl,
      demoUrl: data.demoUrl === '' ? null : data.demoUrl,
      downloadUrl: data.downloadUrl === '' ? null : data.downloadUrl,
      storageKey: data.storageKey === '' ? null : data.storageKey,
    },
  });
  await cacheDelete(productCacheKeys(existing.slug));
  return updated;
};

export const updateProductPricing = async (
  id: string,
  data: { price?: number; originalPrice?: number | null; isPublished?: boolean }
) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy sản phẩm', 404);

  const nextPrice = typeof data.price === 'number' ? data.price : existing.price;
  const updated = await prisma.product.update({
    where: { id },
    data: {
      ...(typeof data.price === 'number' ? { price: nextPrice, isFree: nextPrice === 0 } : {}),
      ...(data.originalPrice !== undefined ? { originalPrice: data.originalPrice } : {}),
      ...(typeof data.isPublished === 'boolean' ? { isPublished: data.isPublished } : {}),
    },
  });
  await cacheDelete(productCacheKeys(existing.slug));
  return updated;
};

export const trackProductDownload = async (slug: string, mode: 'demo' | 'full' = 'demo') => {
  const existing = await prisma.product.findUnique({
    where: { slug },
    select: { id: true, slug: true, price: true, isFree: true, demoUrl: true, downloadUrl: true, downloadCount: true },
  });
  if (!existing) throw new AppError('Không tìm thấy sản phẩm', 404);

  const targetUrl =
    mode === 'full' && (existing.price === 0 || existing.isFree)
      ? existing.downloadUrl || existing.demoUrl
      : existing.demoUrl || (existing.price === 0 || existing.isFree ? existing.downloadUrl : null);

  if (!targetUrl) {
    throw new AppError('Chưa có đường dẫn tải cho bản này', 400);
  }

  const updated = await prisma.product.update({
    where: { id: existing.id },
    data: { downloadCount: { increment: 1 } },
    select: { downloadCount: true },
  });
  await cacheDelete(productCacheKeys(existing.slug));

  return {
    downloadUrl: targetUrl,
    downloadCount: updated.downloadCount,
  };
};

export const deleteProduct = async (id: string) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy sản phẩm', 404);
  const deleted = await prisma.product.delete({ where: { id } });
  await cacheDelete(productCacheKeys(existing.slug));
  return deleted;
};
