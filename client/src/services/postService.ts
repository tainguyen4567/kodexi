import { api } from './api';
import { ApiResponse, Post } from '../types';

export type AiNewsTopic = 'all' | 'webdev' | 'ai' | 'gamedev';

export interface AiSyncResponse {
  scannedCount: number;
  createdCount: number;
  skippedCount: number;
  statusUsed: 'DRAFT' | 'PUBLISHED';
  posts: Array<{
    id: string;
    title: string;
    slug: string;
    status: 'DRAFT' | 'PUBLISHED';
    sourceUrl: string | null;
  }>;
}

export const postService = {
  async listPublic() {
    const { data } = await api.get<ApiResponse<Post[]>>('/posts');
    return data.data;
  },
  async listAdmin() {
    const { data } = await api.get<ApiResponse<Post[]>>('/posts/admin/all');
    return data.data;
  },
  async getBySlug(slug: string) {
    const { data } = await api.get<ApiResponse<Post>>(`/posts/${slug}`);
    return data.data;
  },
  async create(payload: Partial<Post> & { affiliateId?: string | null }) {
    const { data } = await api.post<ApiResponse<Post>>('/posts', payload);
    return data.data;
  },
  async update(id: string, payload: Partial<Post> & { affiliateId?: string | null }) {
    const { data } = await api.put<ApiResponse<Post>>(`/posts/${id}`, payload);
    return data.data;
  },
  async updateStatus(id: string, status: 'DRAFT' | 'PUBLISHED') {
    const { data } = await api.patch<ApiResponse<Post>>(`/posts/${id}/status`, { status });
    return data.data;
  },
  async aiSync(payload: { topic: AiNewsTopic; limit: number; autoPublish?: boolean }) {
    const { data } = await api.post<ApiResponse<AiSyncResponse>>('/posts/ai-sync', payload);
    return data.data;
  },
  async remove(id: string) {
    await api.delete(`/posts/${id}`);
  },
};
