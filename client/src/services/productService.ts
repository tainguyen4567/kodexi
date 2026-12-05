import { api } from './api';
import { ApiResponse, Product } from '../types';

export const productService = {
  async listPublic() {
    const { data } = await api.get<ApiResponse<Product[]>>('/products');
    return data.data;
  },
  async listAdmin() {
    const { data } = await api.get<ApiResponse<Product[]>>('/products/admin/all');
    return data.data;
  },
  async getBySlug(slug: string) {
    const { data } = await api.get<ApiResponse<Product>>(`/products/${slug}`);
    return data.data;
  },
  async create(payload: Partial<Product>) {
    const { data } = await api.post<ApiResponse<Product>>('/products', payload);
    return data.data;
  },
  async update(id: string, payload: Partial<Product>) {
    const { data } = await api.put<ApiResponse<Product>>(`/products/${id}`, payload);
    return data.data;
  },
  async remove(id: string) {
    await api.delete(`/products/${id}`);
  },
};
