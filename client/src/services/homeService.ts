import { api } from './api';
import { AffiliateLink, ApiResponse, Post, Product } from '../types';
import { fetchWithCache, getCachedData } from '../utils/clientCache';

export interface HomeData {
  products: Product[];
  games: Product[];
  posts: Post[];
  affiliates: AffiliateLink[];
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
