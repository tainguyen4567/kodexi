import { api } from './api';
import { ApiResponse, Product } from '../types';
import { fetchWithCache, getCachedData, invalidateClientCache } from '../utils/clientCache';

const LIST_TTL_MS = 45_000;
const DETAIL_TTL_MS = 45_000;

export const productService = {
  getCachedPublic(): Product[] | null {
    return getCachedData<Product[]>('products:public');
  },
  getCachedBySlug(slug: string): Product | null {
    return getCachedData<Product>(`products:slug:${slug}`);
  },
  async listPublic(onUpdate?: (fresh: Product[]) => void) {
    return fetchWithCache(
      'products:public',
      LIST_TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<Product[]>>('/products');
        return data.data;
      },
      onUpdate
    );
  },
  async prefetchPublic() {
    void this.listPublic().catch(() => {});
  },
  getCachedAdmin(): Product[] | null {
    return getCachedData<Product[]>('admin:products');
  },
  async listAdmin(onUpdate?: (fresh: Product[]) => void) {
    return fetchWithCache(
      'admin:products',
      LIST_TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<Product[]>>('/products/admin/all');
        return data.data;
      },
      onUpdate
    );
  },
  prefetchAdmin() {
    void this.listAdmin().catch(() => {});
  },
  async getBySlug(slug: string, onUpdate?: (fresh: Product) => void) {
    return fetchWithCache(
      `products:slug:${slug}`,
      DETAIL_TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<Product>>(`/products/${slug}`);
        return data.data;
      },
      onUpdate
    );
  },
  prefetchBySlug(slug: string) {
    void this.getBySlug(slug).catch(() => {});
  },
  async create(payload: Partial<Product>) {
    const { data } = await api.post<ApiResponse<Product>>('/products', payload);
    invalidateClientCache(['products:', 'admin:products', 'home']);
    return data.data;
  },
  async update(id: string, payload: Partial<Product>) {
    const { data } = await api.put<ApiResponse<Product>>(`/products/${id}`, payload);
    invalidateClientCache(['products:', 'admin:products', 'home']);
    return data.data;
  },
  async remove(id: string) {
    await api.delete(`/products/${id}`);
    invalidateClientCache(['products:', 'admin:products', 'home']);
  },
};
