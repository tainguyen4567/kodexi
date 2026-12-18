import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as uploadService from '../services/uploadService';

export const listProviders = asyncHandler(async (_req: Request, res: Response) => {
  const providers = uploadService.getStorageProviders();
  res.json({ success: true, data: providers });
});

export const signUpload = asyncHandler(async (req: Request, res: Response) => {
  const payload = uploadService.createSignedUpload({
    provider: req.body.provider,
    folder: req.body.folder,
  });
  res.json({ success: true, data: payload });
});
