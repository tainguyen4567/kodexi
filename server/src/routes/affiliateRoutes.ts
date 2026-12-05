import { Router } from 'express';
import * as affiliateController from '../controllers/affiliateController';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware';
import { validate } from '../middlewares/validate';
import { affiliateSchema } from '../validators/affiliateValidator';

const router = Router();

router.get('/', affiliateController.listPublic);
router.get('/admin/all', authenticate, requireAdmin, affiliateController.listAdmin);
router.post('/', authenticate, requireAdmin, validate(affiliateSchema), affiliateController.create);
router.put('/:id', authenticate, requireAdmin, validate(affiliateSchema), affiliateController.update);
router.delete('/:id', authenticate, requireAdmin, affiliateController.remove);

export default router;
