export interface User {
  id: string;
  email: string;
  name: string | null;
  role: 'ADMIN' | 'CUSTOMER';
  avatarUrl?: string | null;
}

export type ProductCategory = 'SOURCE_CODE' | 'GAME';

export interface Product {
  id: string;
  title: string;
  slug: string;
  category: ProductCategory;
  tagline: string | null;
  description: string;
  price: number;
  originalPrice: number | null;
  isFree: boolean;
  thumbnailUrl: string | null;
  previewUrl: string | null;
  demoUrl: string | null;
  downloadUrl: string | null;
  storageKey?: string | null;
  techStack: string[];
  features: string[];
  version: string;
  downloadCount: number;
  isPublished: boolean;
  createdAt: string;
}

export interface AffiliateLink {
  id: string;
  code: string;
  name: string;
  targetUrl: string;
  category: string | null;
  description: string | null;
  clicks: number;
  isActive: boolean;
  createdAt: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  sourceUrl?: string | null;
  isAiGenerated?: boolean;
  tags: string[];
  status: 'DRAFT' | 'PUBLISHED';
  views: number;
  readingTime: number;
  publishedAt: string | null;
  createdAt: string;
  author?: {
    id: string;
    name: string | null;
    avatarUrl: string | null;
  };
  affiliateLink?: {
    id: string;
    code: string;
    name: string;
    description: string | null;
    category: string | null;
  } | null;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
