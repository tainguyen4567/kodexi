import { Prisma } from '@prisma/client';
import { prisma } from '../config/db';
import { AppError } from '../utils/AppError';
import { toSlug } from '../utils/slug';

export const listProducts = async (includeUnpublished = false) => {
  return prisma.product.findMany({
    where: includeUnpublished ? {} : { isPublished: true },
    orderBy: { createdAt: 'desc' },
  });
};

export const getProductBySlug = async (slug: string) => {
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) throw new AppError('Không tìm thấy sản phẩm', 404);
  return product;
};

export const createProduct = async (data: Prisma.ProductCreateInput & { slug?: string }) => {
  const slug = data.slug ? toSlug(data.slug) : toSlug(data.title);
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) throw new AppError('Slug sản phẩm đã tồn tại', 409);

  return prisma.product.create({
    data: {
      ...data,
      slug,
      isFree: data.price === 0 ? true : Boolean(data.isFree),
      thumbnailUrl: data.thumbnailUrl || null,
      previewUrl: data.previewUrl || null,
    },
  });
};

export const updateProduct = async (
  id: string,
  data: Partial<Prisma.ProductUpdateInput> & { price?: number }
) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy sản phẩm', 404);

  return prisma.product.update({
    where: { id },
    data: {
      ...data,
      isFree: typeof data.price === 'number' ? data.price === 0 : undefined,
    },
  });
};

export const deleteProduct = async (id: string) => {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy sản phẩm', 404);
  return prisma.product.delete({ where: { id } });
};
