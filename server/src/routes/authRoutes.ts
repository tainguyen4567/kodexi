import { Router } from 'express';
import * as authController from '../controllers/authController';
import { authenticate } from '../middlewares/authMiddleware';
import { createRateLimiter } from '../middlewares/rateLimit';
import { validate } from '../middlewares/validate';
import {
  forgotPasswordSchema,
  googleLoginSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/authValidator';

const router = Router();

const authSensitiveLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Bạn gửi yêu cầu quá nhanh. Vui lòng thử lại sau ít phút.',
});

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Đăng nhập Admin / User nhận JWT
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: "admin@kodexi.dev" }
 *               password: { type: string, example: "Admin@123456" }
 *     responses:
 *       200:
 *         description: Đăng nhập thành công
 */
router.post('/login', validate(loginSchema), authController.login);

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Đăng ký tài khoản mới (CUSTOMER)
 *     tags: [Auth]
 */
router.post('/register', authSensitiveLimiter, validate(registerSchema), authController.register);

/**
 * @swagger
 * /auth/forgot-password:
 *   post:
 *     summary: Yêu cầu gửi mã 6 số & link khôi phục tài khoản/mật khẩu
 *     tags: [Auth]
 */
router.post(
  '/forgot-password',
  authSensitiveLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

/**
 * @swagger
 * /auth/reset-password:
 *   post:
 *     summary: Đặt lại mật khẩu bằng mã 6 số hoặc token từ email
 *     tags: [Auth]
 */
router.post(
  '/reset-password',
  authSensitiveLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);

router.post('/google', validate(googleLoginSchema), authController.googleLogin);
router.get('/me', authenticate, authController.getMe);

export default router;
