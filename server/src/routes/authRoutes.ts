import { Router } from 'express';
import * as authController from '../controllers/authController';
import { authenticate } from '../middlewares/authMiddleware';
import { validate } from '../middlewares/validate';
import { loginSchema } from '../validators/authValidator';

const router = Router();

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
router.get('/me', authenticate, authController.getMe);

export default router;
