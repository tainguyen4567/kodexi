export interface User {
  id: string;
  email: string;
  name: string | null;
  handle?: string | null;
  bio?: string | null;
  location?: string | null;
  role: 'ADMIN' | 'CUSTOMER';
  avatarUrl?: string | null;
  coverUrl?: string | null;
  isProfileLocked?: boolean;
  hasPassword?: boolean;
  hasGoogle?: boolean;
  createdAt?: string;
}

export interface PublicProfileFeedbackItem {
  id: string;
  targetType: FeedbackTargetType;
  parentId: string | null;
  rating: number;
  comment: string;
  createdAt: string;
  product: { title: string; slug: string; category: ProductCategory } | null;
  post: { title: string; slug: string } | null;
}

export interface PublicProfileData {
  id: string;
  name: string | null;
  handle: string | null;
  bio: string | null;
  location: string | null;
  role: 'ADMIN' | 'CUSTOMER';
  avatarUrl: string | null;
  coverUrl: string | null;
  isProfileLocked: boolean;
  locked: boolean;
  isOwner: boolean;
  feedbackCount?: number;
  recentFeedbacks?: PublicProfileFeedbackItem[];
  createdAt: string;
}

export interface ProfileProductItem {
  id: string;
  title: string;
  slug: string;
  category: ProductCategory;
  tagline: string | null;
  thumbnailUrl: string | null;
  price: number;
  version: string;
  downloadUrl: string | null;
  previewUrl: string | null;
  demoUrl: string | null;
  techStack: string[];
}

export interface ProfileOrderItem {
  id: string;
  orderCode: string;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'EXPIRED';
  paymentMethod: string;
  paidAt: string | null;
  downloadToken: string | null;
  createdAt: string;
  product: ProfileProductItem;
}

export interface UserLibrary {
  orders: ProfileOrderItem[];
  freeProducts: ProfileProductItem[];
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

export type FeedbackTargetType = 'PRODUCT' | 'POST';

export interface FeedbackUser {
  id: string;
  name: string | null;
  handle: string | null;
  avatarUrl: string | null;
  role: 'ADMIN' | 'CUSTOMER';
}

export interface FeedbackReplyItem {
  id: string;
  targetType: FeedbackTargetType;
  productId: string | null;
  postId: string | null;
  parentId: string | null;
  rating: number;
  comment: string;
  isVerifiedBuyer: boolean;
  isEdited?: boolean;
  createdAt: string;
  updatedAt?: string;
  user: FeedbackUser;
}

export interface FeedbackItem extends FeedbackReplyItem {
  replies: FeedbackReplyItem[];
}

export interface FeedbackSummary {
  items: FeedbackItem[];
  totalCount: number;
  discussionCount?: number;
  averageRating: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
