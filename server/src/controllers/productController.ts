import { Request, Response } from 'express';
import { ProductCategory } from '@prisma/client';
import { asyncHandler } from '../utils/asyncHandler';
import * as productService from '../services/productService';

function parseCategory(raw: unknown): ProductCategory | undefined {
  if (raw === ProductCategory.GAME) return ProductCategory.GAME;
  if (raw === ProductCategory.SOURCE_CODE) return ProductCategory.SOURCE_CODE;
  return undefined;
}

export const listPublic = asyncHandler(async (req: Request, res: Response) => {
  const category = parseCategory(req.query.category);
  const products = await productService.listProducts(false, category);
  res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
  res.json({ success: true, data: products });
});

export const listAdmin = asyncHandler(async (req: Request, res: Response) => {
  const category = parseCategory(req.query.category);
  const products = await productService.listProducts(true, category);
  res.json({ success: true, data: products });
});

export const getBySlug = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.getProductBySlug(String(req.params.slug));
  res.json({ success: true, data: product });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.createProduct(req.body);
  res.status(201).json({ success: true, data: product });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.updateProduct(String(req.params.id), req.body);
  res.json({ success: true, data: product });
});

export const updatePricing = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.updateProductPricing(String(req.params.id), req.body);
  res.json({ success: true, data: product });
});

export const trackDownload = asyncHandler(async (req: Request, res: Response) => {
  const mode = req.body?.mode === 'full' ? 'full' : 'demo';
  const result = await productService.trackProductDownload(String(req.params.slug), mode);
  res.json({ success: true, data: result });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await productService.deleteProduct(String(req.params.id));
  res.json({ success: true, message: 'Đã xóa sản phẩm' });
});
