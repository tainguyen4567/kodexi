import { Router } from 'express';
import * as productController from '../controllers/productController';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware';
import { validate } from '../middlewares/validate';
import { productPricingSchema, productSchema } from '../validators/productValidator';

const router = Router();

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Lấy danh sách Source Code & Game đang mở bán
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Danh sách sản phẩm
 */
router.get('/', productController.listPublic);
router.get('/admin/all', authenticate, requireAdmin, productController.listAdmin);
router.get('/:slug', productController.getBySlug);
router.post('/:slug/download', productController.trackDownload);

router.post('/', authenticate, requireAdmin, validate(productSchema), productController.create);
router.patch(
  '/:id/pricing',
  authenticate,
  requireAdmin,
  validate(productPricingSchema),
  productController.updatePricing
);
router.put('/:id', authenticate, requireAdmin, validate(productSchema), productController.update);
router.delete('/:id', authenticate, requireAdmin, productController.remove);

export default router;
