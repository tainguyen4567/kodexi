import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as productService from '../services/productService';

export const listPublic = asyncHandler(async (_req: Request, res: Response) => {
  const products = await productService.listProducts(false);
  res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
  res.json({ success: true, data: products });
});

export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  const products = await productService.listProducts(true);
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

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await productService.deleteProduct(String(req.params.id));
  res.json({ success: true, message: 'Đã xóa sản phẩm' });
});
