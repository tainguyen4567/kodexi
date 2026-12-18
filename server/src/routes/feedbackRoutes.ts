import { Router } from 'express';
import * as feedbackController from '../controllers/feedbackController';
import { authenticate } from '../middlewares/authMiddleware';
import { createRateLimiter } from '../middlewares/rateLimit';
import { validate } from '../middlewares/validate';
import { createFeedbackSchema, feedbackTargetQuerySchema } from '../validators/feedbackValidator';

const router = Router();

const feedbackLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 12,
  message: 'Bạn thao tác đánh giá quá nhanh, vui lòng thử lại sau 1 phút',
});

router.get('/', validate(feedbackTargetQuerySchema), feedbackController.listByTarget);
router.post(
  '/',
  authenticate,
  feedbackLimiter,
  validate(createFeedbackSchema),
  feedbackController.create
);
router.delete('/:id', authenticate, feedbackController.remove);

export default router;
