import { api, API_BASE_URL } from './api';
import { AffiliateLink, ApiResponse } from '../types';

export const affiliateService = {
  async listPublic() {
    const { data } = await api.get<ApiResponse<AffiliateLink[]>>('/affiliates');
    return data.data;
  },
  async listAdmin() {
    const { data } = await api.get<ApiResponse<AffiliateLink[]>>('/affiliates/admin/all');
    return data.data;
  },
  async create(payload: Partial<AffiliateLink>) {
    const { data } = await api.post<ApiResponse<AffiliateLink>>('/affiliates', payload);
    return data.data;
  },
  async update(id: string, payload: Partial<AffiliateLink>) {
    const { data } = await api.put<ApiResponse<AffiliateLink>>(`/affiliates/${id}`, payload);
    return data.data;
  },
  async remove(id: string) {
    await api.delete(`/affiliates/${id}`);
  },
  getTrackingUrl(codeOrId: string) {
    return `${API_BASE_URL}/go/${codeOrId}`;
  },
};
