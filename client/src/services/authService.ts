import { api } from './api';
import { ApiResponse, User } from '../types';

export interface AuthPayload {
  token: string;
  user: User;
}

export interface OtpRequestResponse {
  message: string;
  mailConfigured: boolean;
  devPreview?: {
    code: string;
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
  async requestRegisterOtp(name: string, email: string, password?: string) {
    const { data } = await api.post<ApiResponse<OtpRequestResponse>>(
      '/auth/register/request-otp',
      { name, email, ...(password ? { password } : {}) }
    );
    return data.data;
  },
  async verifyRegisterOtp(email: string, code: string, password: string, name?: string) {
    const { data } = await api.post<ApiResponse<AuthPayload>>(
      '/auth/register/verify-otp',
      { email, code, password, ...(name ? { name } : {}) }
    );
    return data.data;
  },
  async forgotPassword(email: string) {
    const { data } = await api.post<ApiResponse<OtpRequestResponse>>('/auth/forgot-password', {
      email,
    });
    return data.data;
  },
  async resetPassword(payload: { email: string; code: string; password: string }) {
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
