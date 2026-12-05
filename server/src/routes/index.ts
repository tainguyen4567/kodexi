import { Router } from 'express';
import authRoutes from './authRoutes';
import productRoutes from './productRoutes';
import postRoutes from './postRoutes';
import affiliateRoutes from './affiliateRoutes';
import subscriberRoutes from './subscriberRoutes';
import { redirectGo } from '../controllers/affiliateController';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, service: 'kodexi-api', timestamp: new Date().toISOString() });
});

router.get('/go/:id', redirectGo);

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/posts', postRoutes);
router.use('/affiliates', affiliateRoutes);
router.use('/subscribers', subscriberRoutes);

export default router;
