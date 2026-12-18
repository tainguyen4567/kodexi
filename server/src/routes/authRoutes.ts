import { Router } from 'express';
import * as authController from '../controllers/authController';
import { authenticate, optionalAuthenticate } from '../middlewares/authMiddleware';
import { createRateLimiter } from '../middlewares/rateLimit';
import { validate } from '../middlewares/validate';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  googleLoginSchema,
  loginSchema,
  registerOtpRequestSchema,
  registerOtpVerifySchema,
  resetPasswordSchema,
  updateProfileSchema,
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
 */
router.post('/login', validate(loginSchema), authController.login);

/**
 * @swagger
 * /auth/register/request-otp:
 *   post:
 *     summary: Gửi mã OTP 6 số qua email để xác nhận đăng ký tài khoản
 *     tags: [Auth]
 */
router.post(
  '/register/request-otp',
  authSensitiveLimiter,
  validate(registerOtpRequestSchema),
  authController.requestRegisterOtp
);

/**
 * @swagger
 * /auth/register/verify-otp:
 *   post:
 *     summary: Xác nhận mã OTP 6 số và tạo tài khoản mới
 *     tags: [Auth]
 */
router.post(
  '/register/verify-otp',
  authSensitiveLimiter,
  validate(registerOtpVerifySchema),
  authController.verifyRegisterOtp
);

/**
 * @swagger
 * /auth/forgot-password:
 *   post:
 *     summary: Gửi mã OTP 6 số qua email để khôi phục tài khoản / mật khẩu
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
 *     summary: Xác nhận OTP 6 số qua email và đặt lại mật khẩu mới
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
router.patch('/profile', authenticate, validate(updateProfileSchema), authController.updateProfile);
router.post(
  '/change-password',
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword
);
router.get('/profile/library', authenticate, authController.getUserLibrary);
router.get('/users/:identifier', optionalAuthenticate, authController.getPublicProfile);

export default router;
