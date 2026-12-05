import { Router } from 'express';
import * as productController from '../controllers/productController';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware';
import { validate } from '../middlewares/validate';
import { productSchema } from '../validators/productValidator';

const router = Router();

/**
 * @swagger
 * /products:
 *   get:
 *     summary: Lấy danh sách Source Code & Lead Magnets đang mở bán
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: Danh sách sản phẩm
 */
router.get('/', productController.listPublic);
router.get('/admin/all', authenticate, requireAdmin, productController.listAdmin);
router.get('/:slug', productController.getBySlug);

router.post('/', authenticate, requireAdmin, validate(productSchema), productController.create);
router.put('/:id', authenticate, requireAdmin, validate(productSchema), productController.update);
router.delete('/:id', authenticate, requireAdmin, productController.remove);

export default router;
