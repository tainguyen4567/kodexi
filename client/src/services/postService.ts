import { api } from './api';
import { ApiResponse, Post } from '../types';
import { fetchWithCache, getCachedData, invalidateClientCache } from '../utils/clientCache';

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

const LIST_TTL_MS = 45_000;
const DETAIL_TTL_MS = 45_000;

export const postService = {
  getCachedPublic(): Post[] | null {
    return getCachedData<Post[]>('posts:public');
  },
  getCachedBySlug(slug: string): Post | null {
    return getCachedData<Post>(`posts:slug:${slug}`);
  },
  async listPublic(onUpdate?: (fresh: Post[]) => void) {
    return fetchWithCache(
      'posts:public',
      LIST_TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<Post[]>>('/posts');
        return data.data;
      },
      onUpdate
    );
  },
  prefetchPublic() {
    void this.listPublic().catch(() => {});
  },
  getCachedAdmin(): Post[] | null {
    return getCachedData<Post[]>('admin:posts');
  },
  async listAdmin(onUpdate?: (fresh: Post[]) => void) {
    return fetchWithCache(
      'admin:posts',
      LIST_TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<Post[]>>('/posts/admin/all');
        return data.data;
      },
      onUpdate
    );
  },
  prefetchAdmin() {
    void this.listAdmin().catch(() => {});
  },
  async getBySlug(slug: string, onUpdate?: (fresh: Post) => void) {
    return fetchWithCache(
      `posts:slug:${slug}`,
      DETAIL_TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<Post>>(`/posts/${slug}`);
        return data.data;
      },
      onUpdate
    );
  },
  prefetchBySlug(slug: string) {
    void this.getBySlug(slug).catch(() => {});
  },
  async create(payload: Partial<Post> & { affiliateId?: string | null }) {
    const { data } = await api.post<ApiResponse<Post>>('/posts', payload);
    invalidateClientCache(['posts:', 'admin:posts', 'home']);
    return data.data;
  },
  async update(id: string, payload: Partial<Post> & { affiliateId?: string | null }) {
    const { data } = await api.put<ApiResponse<Post>>(`/posts/${id}`, payload);
    invalidateClientCache(['posts:', 'admin:posts', 'home']);
    return data.data;
  },
  async updateStatus(id: string, status: 'DRAFT' | 'PUBLISHED') {
    const { data } = await api.patch<ApiResponse<Post>>(`/posts/${id}/status`, { status });
    invalidateClientCache(['posts:', 'admin:posts', 'home']);
    return data.data;
  },
  async aiSync(payload: { topic: AiNewsTopic; limit: number; autoPublish?: boolean }) {
    const { data } = await api.post<ApiResponse<AiSyncResponse>>('/posts/ai-sync', payload);
    invalidateClientCache(['posts:', 'admin:posts', 'home']);
    return data.data;
  },
  async remove(id: string) {
    await api.delete(`/posts/${id}`);
    invalidateClientCache(['posts:', 'admin:posts', 'home']);
  },
};
