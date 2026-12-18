import { Router } from 'express';
import * as uploadController from '../controllers/uploadController';
import { authenticate, requireAdmin } from '../middlewares/authMiddleware';
import { validate } from '../middlewares/validate';
import { signedDownloadSchema, signUploadSchema } from '../validators/uploadValidator';

const router = Router();

router.get('/providers', authenticate, requireAdmin, uploadController.listProviders);
router.post('/sign', authenticate, requireAdmin, validate(signUploadSchema), uploadController.signUpload);
router.post(
  '/signed-download',
  authenticate,
  requireAdmin,
  validate(signedDownloadSchema),
  uploadController.signDownload
);

export default router;
