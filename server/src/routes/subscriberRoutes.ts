import { Router } from 'express';
import * as subscriberController from '../controllers/subscriberController';
import { validate } from '../middlewares/validate';
import { subscriberSchema } from '../validators/affiliateValidator';

const router = Router();

router.post('/', validate(subscriberSchema), subscriberController.subscribe);

export default router;
