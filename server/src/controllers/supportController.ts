import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as aiSupportService from '../services/aiSupportService';

export const chat = asyncHandler(async (req: Request, res: Response) => {
  const { message, history } = req.body;
  const result = await aiSupportService.generateSupportReply(message, history);
  res.json({ success: true, data: result });
});
