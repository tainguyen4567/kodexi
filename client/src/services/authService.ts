import { api } from './api';
import { ApiResponse, User } from '../types';

export interface AuthPayload {
  token: string;
  user: User;
}

export interface ForgotPasswordResponse {
  message: string;
  mailConfigured: boolean;
  devPreview?: {
    code: string;
    resetUrl: string;
    note: string;
  };
}

export const authService = {
  async login(email: string, password: string) {
    const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/login', {
      email,
      password,
    });
    return data.data;
  },
  async register(name: string, email: string, password: string) {
    const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/register', {
      name,
      email,
      password,
    });
    return data.data;
  },
  async forgotPassword(email: string) {
    const { data } = await api.post<ApiResponse<ForgotPasswordResponse>>('/auth/forgot-password', {
      email,
    });
    return data.data;
  },
  async resetPassword(payload: {
    token?: string;
    email?: string;
    code?: string;
    password: string;
  }) {
    const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/reset-password', payload);
    return data.data;
  },
  async loginWithGoogle(credential: string) {
    const { data } = await api.post<ApiResponse<AuthPayload>>('/auth/google', {
      credential,
    });
    return data.data;
  },
  async getMe() {
    const { data } = await api.get<ApiResponse<User>>('/auth/me');
    return data.data;
  },
};
