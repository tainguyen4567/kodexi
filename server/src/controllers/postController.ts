import { Request, Response } from 'express';
import { asyncHandler } from '../utils/asyncHandler';
import * as postService from '../services/postService';
import * as geminiBlogService from '../services/geminiBlogService';

export const listPublic = asyncHandler(async (_req: Request, res: Response) => {
  const posts = await postService.listPosts(false);
  res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
  res.json({ success: true, data: posts });
});

export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  const posts = await postService.listPosts(true);
  res.json({ success: true, data: posts });
});

export const getBySlug = asyncHandler(async (req: Request, res: Response) => {
  const post = await postService.getPostBySlug(String(req.params.slug));
  res.json({ success: true, data: post });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const post = await postService.createPost(req.user!.userId, req.body);
  res.status(201).json({ success: true, data: post });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const post = await postService.updatePost(String(req.params.id), req.body);
  res.json({ success: true, data: post });
});

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const post = await postService.updatePost(String(req.params.id), { status: req.body.status });
  res.json({ success: true, data: post });
});

export const aiSync = asyncHandler(async (req: Request, res: Response) => {
  const result = await geminiBlogService.syncAiBlogPosts({
    authorId: req.user!.userId,
    topic: req.body?.topic,
    limit: req.body?.limit,
    autoPublish: req.body?.autoPublish,
  });
  res.status(201).json({ success: true, data: result });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await postService.deletePost(String(req.params.id));
  res.json({ success: true, message: 'Đã xóa bài viết' });
});
