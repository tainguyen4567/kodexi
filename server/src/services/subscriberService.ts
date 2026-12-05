import { prisma } from '../config/db';

export const subscribe = async (data: {
  email: string;
  source: string;
  productId?: string;
}) => {
  return prisma.subscriber.upsert({
    where: { email: data.email },
    update: { source: data.source, productId: data.productId },
    create: {
      email: data.email,
      source: data.source,
      productId: data.productId,
    },
  });
};
