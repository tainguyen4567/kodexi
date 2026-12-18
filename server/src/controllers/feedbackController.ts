import { FeedbackTargetType } from '@prisma/client';
import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as feedbackService from '../services/feedbackService';

export const listByTarget = asyncHandler(async (req: Request, res: Response) => {
  const targetType = req.query.targetType as FeedbackTargetType;
  const targetId = String(req.query.targetId);
  const summary = await feedbackService.listFeedbacks(targetType, targetId);
  res.json({ success: true, data: summary });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const item = await feedbackService.createFeedback(req.user!.userId, req.user!.email, req.body);
  res.status(201).json({ success: true, data: item });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const item = await feedbackService.updateFeedback(
    String(req.params.id),
    req.user!.userId,
    req.body
  );
  res.json({ success: true, data: item });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await feedbackService.deleteFeedback(
    String(req.params.id),
    req.user!.userId,
    req.user!.role
  );
  res.json({ success: true, message: 'Đã xóa bình luận' });
});
