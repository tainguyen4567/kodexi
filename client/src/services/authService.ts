import { api } from './api';
import { ApiResponse, User } from '../types';

export const authService = {
  async login(email: string, password: string) {
    const { data } = await api.post<ApiResponse<{ token: string; user: User }>>('/auth/login', {
      email,
      password,
    });
    return data.data;
  },
  async loginWithGoogle(credential: string) {
    const { data } = await api.post<ApiResponse<{ token: string; user: User }>>('/auth/google', {
      credential,
    });
    return data.data;
  },
  async getMe() {
    const { data } = await api.get<ApiResponse<User>>('/auth/me');
    return data.data;
  },
};
