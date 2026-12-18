import { api } from './api';
import { ApiResponse } from '../types';

export interface SupportChatMessage {
  role: 'user' | 'assistant';
  content: string;
  suggestedLinks?: Array<{ label: string; path: string }>;
}

export interface SupportChatResponse {
  reply: string;
  suggestedLinks: Array<{ label: string; path: string }>;
}

export const supportService = {
  async sendMessage(
    message: string,
    history: Array<{ role: 'user' | 'assistant'; content: string }>
  ): Promise<SupportChatResponse> {
    const { data } = await api.post<ApiResponse<SupportChatResponse>>('/support/chat', {
      message,
      history,
    });
    return data.data;
  },
};
