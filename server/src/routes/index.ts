import { Router } from 'express';
import { PostStatus, ProductCategory } from '@prisma/client';
import authRoutes from './authRoutes';
import productRoutes from './productRoutes';
import postRoutes from './postRoutes';
import affiliateRoutes from './affiliateRoutes';
import subscriberRoutes from './subscriberRoutes';
import uploadRoutes from './uploadRoutes';
import feedbackRoutes from './feedbackRoutes';
import supportRoutes from './supportRoutes';
import { redirectGo } from '../controllers/affiliateController';
import { prisma } from '../config/db';
import { asyncHandler } from '../utils/asyncHandler';
import { CACHE_KEYS, cacheGetOrSet } from '../utils/cache';
import * as productService from '../services/productService';
import * as postService from '../services/postService';
import * as affiliateService from '../services/affiliateService';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, service: 'kodexi-api', timestamp: new Date().toISOString() });
});

router.get(
  '/home',
  asyncHandler(async (_req, res) => {
    const data = await cacheGetOrSet(CACHE_KEYS.PUBLIC_HOME, 45, async () => {
      const [products, games, posts, affiliates, recentFeedbacks] = await Promise.all([
        productService.listProducts(false, ProductCategory.SOURCE_CODE),
        productService.listProducts(false, ProductCategory.GAME),
        postService.listPosts(false),
        affiliateService.listAffiliateLinks(true),
        prisma.feedback.findMany({
          where: { parentId: null },
          orderBy: [{ rating: 'desc' }, { createdAt: 'desc' }],
          take: 3,
          select: {
            id: true,
            targetType: true,
            rating: true,
            comment: true,
            isVerifiedBuyer: true,
            createdAt: true,
            user: {
              select: {
                id: true,
                name: true,
                handle: true,
                avatarUrl: true,
              },
            },
            product: { select: { title: true, slug: true, category: true } },
            post: { select: { title: true, slug: true } },
          },
        }),
      ]);
      return {
        products: products.slice(0, 5),
        games: games.slice(0, 5),
        posts: posts.slice(0, 5),
        affiliates: affiliates.slice(0, 3),
        recentFeedbacks,
      };
    });
    res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    res.json({ success: true, data });
  })
);

// Dynamic Sitemap XML for Products, Games & Blog Posts
router.get(
  '/sitemap.xml',
  asyncHandler(async (_req, res) => {
    const siteUrl = 'https://kodexi-vn.vercel.app';
    const [products, posts] = await Promise.all([
      prisma.product.findMany({
        where: { isPublished: true },
        select: { slug: true, category: true, updatedAt: true },
      }),
      prisma.post.findMany({ where: { status: PostStatus.PUBLISHED }, select: { slug: true, updatedAt: true } }),
    ]);

    const urls = [
      `<url><loc>${siteUrl}/games</loc><priority>0.9</priority></url>`,
      ...products.map((p) => {
        const prefix = p.category === ProductCategory.GAME ? 'games' : 'store';
        return `<url><loc>${siteUrl}/${prefix}/${p.slug}</loc><lastmod>${p.updatedAt.toISOString()}</lastmod><priority>0.8</priority></url>`;
      }),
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
router.use('/uploads', uploadRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/support', supportRoutes);

export default router;
