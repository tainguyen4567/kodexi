import { Router } from 'express';
import { PostStatus } from '@prisma/client';
import authRoutes from './authRoutes';
import productRoutes from './productRoutes';
import postRoutes from './postRoutes';
import affiliateRoutes from './affiliateRoutes';
import subscriberRoutes from './subscriberRoutes';
import { redirectGo } from '../controllers/affiliateController';
import { prisma } from '../config/db';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, service: 'kodexi-api', timestamp: new Date().toISOString() });
});

// Dynamic Sitemap XML for Products & Blog Posts
router.get(
  '/sitemap.xml',
  asyncHandler(async (_req, res) => {
    const siteUrl = 'https://kodexi-vn.vercel.app';
    const [products, posts] = await Promise.all([
      prisma.product.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } }),
      prisma.post.findMany({ where: { status: PostStatus.PUBLISHED }, select: { slug: true, updatedAt: true } }),
    ]);

    const urls = [
      ...products.map(
        (p) => `<url><loc>${siteUrl}/store/${p.slug}</loc><lastmod>${p.updatedAt.toISOString()}</lastmod><priority>0.8</priority></url>`
      ),
      ...posts.map(
        (p) => `<url><loc>${siteUrl}/blog/${p.slug}</loc><lastmod>${p.updatedAt.toISOString()}</lastmod><priority>0.8</priority></url>`
      ),
    ];

    res.header('Content-Type', 'application/xml');
    res.send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
    );
  })
);

router.get('/go/:id', redirectGo);

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/posts', postRoutes);
router.use('/affiliates', affiliateRoutes);
router.use('/subscribers', subscriberRoutes);

export default router;
