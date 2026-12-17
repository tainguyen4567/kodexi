import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as affiliateService from '../services/affiliateService';

export const listPublic = asyncHandler(async (_req: Request, res: Response) => {
  const links = await affiliateService.listAffiliateLinks(true);
  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
  res.json({ success: true, data: links });
});

export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  const links = await affiliateService.listAffiliateLinks(false);
  res.json({ success: true, data: links });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const link = await affiliateService.createAffiliateLink(req.body);
  res.status(201).json({ success: true, data: link });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const link = await affiliateService.updateAffiliateLink(String(req.params.id), req.body);
  res.json({ success: true, data: link });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await affiliateService.deleteAffiliateLink(String(req.params.id));
  res.json({ success: true, message: 'Đã xóa Affiliate Link' });
});

export const redirectGo = asyncHandler(async (req: Request, res: Response) => {
  const targetUrl = await affiliateService.trackAndResolveRedirect(String(req.params.id), {
    ip: req.ip,
    userAgent: req.get('user-agent'),
    referer: req.get('referer'),
  });
  res.redirect(302, targetUrl);
});
