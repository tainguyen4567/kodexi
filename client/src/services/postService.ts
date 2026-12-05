import { api } from './api';
import { ApiResponse, Post } from '../types';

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
  async remove(id: string) {
    await api.delete(`/posts/${id}`);
  },
};
