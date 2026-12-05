import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as subscriberService from '../services/subscriberService';

export const subscribe = asyncHandler(async (req: Request, res: Response) => {
  const subscriber = await subscriberService.subscribe(req.body);
  res.status(201).json({
    success: true,
    message: 'Đăng ký nhận tài nguyên thành công!',
    data: subscriber,
  });
});
