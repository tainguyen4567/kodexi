import { api } from './api';
import {
  ApiResponse,
  FeedbackReplyItem,
  FeedbackSummary,
  FeedbackTargetType,
} from '../types';
import { fetchWithCache, getCachedData, invalidateClientCache } from '../utils/clientCache';

const TTL_MS = 30_000;

const cacheKey = (targetType: FeedbackTargetType, targetId: string) =>
  `feedback:${targetType}:${targetId}`;

export const feedbackService = {
  getCached(targetType: FeedbackTargetType, targetId: string): FeedbackSummary | null {
    return getCachedData<FeedbackSummary>(cacheKey(targetType, targetId));
  },
  async list(
    targetType: FeedbackTargetType,
    targetId: string,
    onUpdate?: (fresh: FeedbackSummary) => void
  ): Promise<FeedbackSummary> {
    return fetchWithCache(
      cacheKey(targetType, targetId),
      TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<FeedbackSummary>>('/feedback', {
          params: { targetType, targetId },
        });
        return data.data;
      },
      onUpdate
    );
  },
  async create(payload: {
    targetType: FeedbackTargetType;
    targetId: string;
    parentId?: string | null;
    rating?: number;
    comment: string;
  }): Promise<FeedbackReplyItem> {
    const { data } = await api.post<ApiResponse<FeedbackReplyItem>>('/feedback', payload);
    invalidateClientCache([cacheKey(payload.targetType, payload.targetId)]);
    return data.data;
  },
  async update(
    id: string,
    targetType: FeedbackTargetType,
    targetId: string,
    payload: { comment: string; rating?: number }
  ): Promise<FeedbackReplyItem> {
    const { data } = await api.patch<ApiResponse<FeedbackReplyItem>>(`/feedback/${id}`, payload);
    invalidateClientCache([cacheKey(targetType, targetId)]);
    return data.data;
  },
  async remove(id: string, targetType: FeedbackTargetType, targetId: string): Promise<void> {
    await api.delete(`/feedback/${id}`);
    invalidateClientCache([cacheKey(targetType, targetId)]);
  },
};
