import { Router } from 'express';
import * as postController from '../controllers/postController';
import { authenticate, authenticateAdminOrCron, requireAdmin } from '../middlewares/authMiddleware';
import { validate } from '../middlewares/validate';
import { aiSyncPostsSchema, postSchema, postStatusSchema } from '../validators/postValidator';

const router = Router();

/**
 * @swagger
 * /posts:
 *   get:
 *     summary: Lấy danh sách bài viết Tech Blog đã xuất bản
 *     tags: [Posts]
 *     responses:
 *       200:
 *         description: Danh sách bài viết
 */
router.get('/', postController.listPublic);
router.get('/admin/all', authenticate, requireAdmin, postController.listAdmin);
router.get('/:slug', postController.getBySlug);

router.post(
  '/ai-sync',
  authenticateAdminOrCron,
  validate(aiSyncPostsSchema),
  postController.aiSync
);
router.post('/', authenticate, requireAdmin, validate(postSchema), postController.create);
router.patch(
  '/:id/status',
  authenticate,
  requireAdmin,
  validate(postStatusSchema),
  postController.updateStatus
);
router.put('/:id', authenticate, requireAdmin, validate(postSchema), postController.update);
router.delete('/:id', authenticate, requireAdmin, postController.remove);

export default router;
