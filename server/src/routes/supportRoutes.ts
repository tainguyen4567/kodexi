import { Router } from 'express';
import * as supportController from '../controllers/supportController';
import { createRateLimiter } from '../middlewares/rateLimit';
import { validate } from '../middlewares/validate';
import { supportChatSchema } from '../validators/supportValidator';

const router = Router();

const supportLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 20,
  message: 'Bạn gửi quá nhiều tin nhắn hỗ trợ, vui lòng đợi 1 phút.',
});

router.post('/chat', supportLimiter, validate(supportChatSchema), supportController.chat);

export default router;
