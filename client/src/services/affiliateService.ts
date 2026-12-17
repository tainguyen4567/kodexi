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
  async listAdmin() {
    const { data } = await api.get<ApiResponse<AffiliateLink[]>>('/affiliates/admin/all');
    return data.data;
  },
  async create(payload: Partial<AffiliateLink>) {
    const { data } = await api.post<ApiResponse<AffiliateLink>>('/affiliates', payload);
    invalidateClientCache(['affiliates:', 'home']);
    return data.data;
  },
  async update(id: string, payload: Partial<AffiliateLink>) {
    const { data } = await api.put<ApiResponse<AffiliateLink>>(`/affiliates/${id}`, payload);
    invalidateClientCache(['affiliates:', 'home']);
    return data.data;
  },
  async remove(id: string) {
    await api.delete(`/affiliates/${id}`);
    invalidateClientCache(['affiliates:', 'home']);
  },
  getTrackingUrl(codeOrId: string) {
    return `${API_BASE_URL}/go/${codeOrId}`;
  },
};
