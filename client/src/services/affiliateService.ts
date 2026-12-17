import { api, API_BASE_URL } from './api';
import { AffiliateLink, ApiResponse } from '../types';
import { fetchWithCache, getCachedData, invalidateClientCache } from '../utils/clientCache';

const AFFILIATES_TTL_MS = 60_000;

export const affiliateService = {
  getCachedPublic(): AffiliateLink[] | null {
    return getCachedData<AffiliateLink[]>('affiliates:public');
  },
  async listPublic(onUpdate?: (fresh: AffiliateLink[]) => void) {
    return fetchWithCache(
      'affiliates:public',
      AFFILIATES_TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<AffiliateLink[]>>('/affiliates');
        return data.data;
      },
      onUpdate
    );
  },
  prefetchPublic() {
    void this.listPublic().catch(() => {});
  },
  getCachedAdmin(): AffiliateLink[] | null {
    return getCachedData<AffiliateLink[]>('admin:affiliates');
  },
  async listAdmin(onUpdate?: (fresh: AffiliateLink[]) => void) {
    return fetchWithCache(
      'admin:affiliates',
      AFFILIATES_TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<AffiliateLink[]>>('/affiliates/admin/all');
        return data.data;
      },
      onUpdate
    );
  },
  prefetchAdmin() {
    void this.listAdmin().catch(() => {});
  },
  async create(payload: Partial<AffiliateLink>) {
    const { data } = await api.post<ApiResponse<AffiliateLink>>('/affiliates', payload);
    invalidateClientCache(['affiliates:', 'admin:affiliates', 'home']);
    return data.data;
  },
  async update(id: string, payload: Partial<AffiliateLink>) {
    const { data } = await api.put<ApiResponse<AffiliateLink>>(`/affiliates/${id}`, payload);
    invalidateClientCache(['affiliates:', 'admin:affiliates', 'home']);
    return data.data;
  },
  async remove(id: string) {
    await api.delete(`/affiliates/${id}`);
    invalidateClientCache(['affiliates:', 'admin:affiliates', 'home']);
  },
  getTrackingUrl(codeOrId: string) {
    return `${API_BASE_URL}/go/${codeOrId}`;
  },
};
