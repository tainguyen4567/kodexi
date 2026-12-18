import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as uploadService from '../services/uploadService';

export const listProviders = asyncHandler(async (_req: Request, res: Response) => {
  const providers = uploadService.getStorageProviders();
  res.json({ success: true, data: providers });
});

export const signUpload = asyncHandler(async (req: Request, res: Response) => {
  const payload = await uploadService.createSignedUpload({
    provider: req.body.provider,
    kind: req.body.kind,
    visibility: req.body.visibility,
    folder: req.body.folder,
    fileName: req.body.fileName,
  });
  res.json({ success: true, data: payload });
});

export const signProfileImageUpload = asyncHandler(async (req: Request, res: Response) => {
  const payload = await uploadService.createSignedUpload({
    provider: req.body.provider,
    kind: 'image',
    visibility: 'public',
    folder: 'avatars',
    fileName: req.body.fileName,
  });
  res.json({ success: true, data: payload });
});

export const signDownload = asyncHandler(async (req: Request, res: Response) => {
  const downloadUrl = await uploadService.createSignedDownloadUrl(
    req.body.storageKey,
    req.body.expiresIn
  );
  res.json({ success: true, data: { downloadUrl } });
});
