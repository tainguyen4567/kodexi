import crypto from 'crypto';
import { prisma } from '../config/db';
import { AppError } from '../utils/AppError';
import { CACHE_KEYS, cacheDelete, cacheGetOrSet } from '../utils/cache';

export const listAffiliateLinks = async (onlyActive = false) => {
  if (onlyActive) {
    return cacheGetOrSet(CACHE_KEYS.PUBLIC_AFFILIATES, 60, () =>
      prisma.affiliateLink.findMany({
        where: { isActive: true },
        orderBy: { createdAt: 'desc' },
      })
    );
  }

  return prisma.affiliateLink.findMany({
    orderBy: { createdAt: 'desc' },
  });
};

export const createAffiliateLink = async (data: {
  code: string;
  name: string;
  targetUrl: string;
  category?: string;
  description?: string;
  isActive?: boolean;
}) => {
  const existing = await prisma.affiliateLink.findUnique({ where: { code: data.code } });
  if (existing) throw new AppError('Mã Affiliate đã tồn tại', 409);
  const created = await prisma.affiliateLink.create({ data });
  await cacheDelete([CACHE_KEYS.PUBLIC_AFFILIATES, CACHE_KEYS.PUBLIC_HOME]);
  return created;
};

export const updateAffiliateLink = async (
  id: string,
  data: Partial<{
    code: string;
    name: string;
    targetUrl: string;
    category: string;
    description: string;
    isActive: boolean;
  }>
) => {
  const existing = await prisma.affiliateLink.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy Affiliate Link', 404);
  const updated = await prisma.affiliateLink.update({ where: { id }, data });
  await cacheDelete([CACHE_KEYS.PUBLIC_AFFILIATES, CACHE_KEYS.PUBLIC_HOME]);
  return updated;
};

export const deleteAffiliateLink = async (id: string) => {
  const existing = await prisma.affiliateLink.findUnique({ where: { id } });
  if (!existing) throw new AppError('Không tìm thấy Affiliate Link', 404);
  const deleted = await prisma.affiliateLink.delete({ where: { id } });
  await cacheDelete([CACHE_KEYS.PUBLIC_AFFILIATES, CACHE_KEYS.PUBLIC_HOME]);
  return deleted;
};

export const trackAndResolveRedirect = async (
  idOrCode: string,
  meta: { ip?: string; userAgent?: string; referer?: string }
): Promise<string> => {
  const link = await prisma.affiliateLink.findFirst({
    where: {
      OR: [{ id: idOrCode }, { code: idOrCode }],
      isActive: true,
    },
  });

  if (!link) {
    throw new AppError('Liên kết không tồn tại hoặc đã ngừng hoạt động', 404);
  }

  const ipHash = meta.ip
    ? crypto.createHash('sha256').update(meta.ip).digest('hex').slice(0, 16)
    : null;

  await prisma.$transaction([
    prisma.affiliateLink.update({
      where: { id: link.id },
      data: { clicks: { increment: 1 } },
    }),
    prisma.affiliateClick.create({
      data: {
        affiliateLinkId: link.id,
        ipHash,
        userAgent: meta.userAgent?.slice(0, 255) || null,
        referer: meta.referer?.slice(0, 255) || null,
      },
    }),
  ]);

  return link.targetUrl;
};
