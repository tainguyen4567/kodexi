import { api } from './api';
import { AffiliateLink, ApiResponse, FeedbackTargetType, Post, Product, ProductCategory } from '../types';
import { fetchWithCache, getCachedData } from '../utils/clientCache';

export interface HomeFeedbackItem {
  id: string;
  targetType: FeedbackTargetType;
  rating: number;
  comment: string;
  isVerifiedBuyer: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    handle: string | null;
    avatarUrl: string | null;
  };
  product: { title: string; slug: string; category: ProductCategory } | null;
  post: { title: string; slug: string } | null;
}

export interface HomeData {
  products: Product[];
  games: Product[];
  posts: Post[];
  affiliates: AffiliateLink[];
  recentFeedbacks?: HomeFeedbackItem[];
}

const HOME_CACHE_KEY = 'home';
const HOME_TTL_MS = 45_000;

export const homeService = {
  getCached(): HomeData | null {
    return getCachedData<HomeData>(HOME_CACHE_KEY);
  },
  async getHome(onUpdate?: (fresh: HomeData) => void): Promise<HomeData> {
    return fetchWithCache(
      HOME_CACHE_KEY,
      HOME_TTL_MS,
      async () => {
        const { data } = await api.get<ApiResponse<HomeData>>('/home');
        return data.data;
      },
      onUpdate
    );
  },
};
