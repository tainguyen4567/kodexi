import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as authService from '../services/authService';

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const result = await authService.login(email, password);
  res.json({ success: true, data: result });
});

export const requestRegisterOtp = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  const result = await authService.requestRegisterOtp(name, email, password);
  res.json({ success: true, data: result });
});

export const verifyRegisterOtp = asyncHandler(async (req: Request, res: Response) => {
  const { email, code, password, name } = req.body;
  const result = await authService.verifyRegisterOtp(email, code, password, name);
  res.status(201).json({ success: true, data: result });
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  const result = await authService.forgotPassword(email);
  res.json({ success: true, data: result });
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email, code, password } = req.body;
  const result = await authService.resetPassword(email, code, password);
  res.json({ success: true, data: result });
});

export const googleLogin = asyncHandler(async (req: Request, res: Response) => {
  const { credential } = req.body;
  const result = await authService.loginWithGoogle(credential);
  res.json({ success: true, data: result });
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.getMe(req.user!.userId);
  res.json({ success: true, data: user });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const user = await authService.updateProfile(req.user!.userId, req.body);
  res.json({ success: true, data: user });
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  const result = await authService.changePassword(req.user!.userId, currentPassword, newPassword);
  res.json({ success: true, data: result });
});

export const getUserLibrary = asyncHandler(async (req: Request, res: Response) => {
  const library = await authService.getUserLibrary(req.user!.userId, req.user!.email);
  res.json({ success: true, data: library });
});

export const getPublicProfile = asyncHandler(async (req: Request, res: Response) => {
  const identifier = Array.isArray(req.params.identifier)
    ? req.params.identifier[0]
    : req.params.identifier;
  const profile = await authService.getPublicProfile(identifier, req.user?.userId);
  res.json({ success: true, data: profile });
});
