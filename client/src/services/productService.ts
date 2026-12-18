import { api } from './api';
import { ApiResponse, Product, ProductCategory } from '../types';
import { fetchWithCache, getCachedData, invalidateClientCache } from '../utils/clientCache';

const LIST_TTL_MS = 45_000;
const DETAIL_TTL_MS = 45_000;

const publicKey = (category?: ProductCategory) =>
  category ? `products:public:${category}` : 'products:public:all';

const adminKey = (category?: ProductCategory) =>
  category ? `admin:products:${category}` : 'admin:products:all';

export const productService = {
  getCachedPublic(category?: ProductCategory): Product[] | null {
    return getCachedData<Product[]>(publicKey(category));
  },
  getCachedBySlug(slug: string): Product | null {
    return getCachedData<Product>(`products:slug:${slug}`);
  },
  async listPublic(onUpdate?: (fresh: Product[]) => void, category?: ProductCategory) {
    return fetchWithCache(
      publicKey(category),
      LIST_TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<Product[]>>('/products', {
          params: category ? { category } : undefined,
        });
        return data.data;
      },
      onUpdate
    );
  },
  async prefetchPublic(category?: ProductCategory) {
    void this.listPublic(undefined, category).catch(() => {});
  },
  getCachedAdmin(category?: ProductCategory): Product[] | null {
    return getCachedData<Product[]>(adminKey(category));
  },
  async listAdmin(onUpdate?: (fresh: Product[]) => void, category?: ProductCategory) {
    return fetchWithCache(
      adminKey(category),
      LIST_TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<Product[]>>('/products/admin/all', {
          params: category ? { category } : undefined,
        });
        return data.data;
      },
      onUpdate
    );
  },
  prefetchAdmin(category?: ProductCategory) {
    void this.listAdmin(undefined, category).catch(() => {});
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
  async updatePricing(
    id: string,
    payload: { price?: number; originalPrice?: number | null; isPublished?: boolean }
  ) {
    const { data } = await api.patch<ApiResponse<Product>>(`/products/${id}/pricing`, payload);
    invalidateClientCache(['products:', 'admin:products', 'home']);
    return data.data;
  },
  async trackDownload(slug: string, mode: 'demo' | 'full' = 'demo') {
    const { data } = await api.post<ApiResponse<{ downloadUrl: string; downloadCount: number }>>(
      `/products/${slug}/download`,
      { mode }
    );
    invalidateClientCache(['products:', 'admin:products', 'home']);
    return data.data;
  },
  async remove(id: string) {
    await api.delete(`/products/${id}`);
    invalidateClientCache(['products:', 'admin:products', 'home']);
  },
};
