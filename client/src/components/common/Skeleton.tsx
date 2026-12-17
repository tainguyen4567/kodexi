import React from 'react';

export const SkeletonBox: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`skeleton-shimmer rounded-md ${className}`} />
);

export const ProductCardSkeleton: React.FC = () => (
  <div className="bento-card p-5 flex flex-col justify-between space-y-4">
    <div>
      <div className="flex items-center justify-between gap-2">
        <SkeletonBox className="h-3.5 w-12" />
        <SkeletonBox className="h-5 w-20 rounded-md" />
      </div>
      <SkeletonBox className="h-4 w-3/4 mt-3.5" />
      <SkeletonBox className="h-3 w-full mt-2.5" />
      <SkeletonBox className="h-3 w-5/6 mt-1.5" />
    </div>
    <div className="flex gap-1.5 pt-1">
      <SkeletonBox className="h-5 w-14" />
      <SkeletonBox className="h-5 w-16" />
      <SkeletonBox className="h-5 w-12" />
    </div>
  </div>
);

export const PostCardSkeleton: React.FC<{ withCover?: boolean }> = ({ withCover = true }) => (
  <div className="bento-card overflow-hidden flex flex-col">
    {withCover && <SkeletonBox className="aspect-video w-full rounded-none" />}
    <div className="p-5 space-y-2.5">
      <div className="flex items-center gap-2">
        <SkeletonBox className="h-3 w-20" />
        <SkeletonBox className="h-3 w-16" />
      </div>
      <SkeletonBox className="h-4 w-4/5" />
      <SkeletonBox className="h-3 w-full" />
      <SkeletonBox className="h-3 w-2/3" />
      <div className="flex gap-1.5 pt-1">
        <SkeletonBox className="h-5 w-14" />
        <SkeletonBox className="h-5 w-16" />
      </div>
    </div>
  </div>
);

export const DealCardSkeleton: React.FC = () => (
  <div className="bento-card p-5 space-y-3">
    <div className="flex items-center justify-between">
      <SkeletonBox className="h-5 w-24" />
      <SkeletonBox className="h-4 w-4" />
    </div>
    <SkeletonBox className="h-5 w-2/3" />
    <SkeletonBox className="h-3 w-full" />
    <SkeletonBox className="h-3 w-3/4" />
    <div className="pt-3 border-t border-zinc-200/70 dark:border-zinc-800/70 flex justify-between">
      <SkeletonBox className="h-3 w-24" />
      <SkeletonBox className="h-3 w-20" />
    </div>
  </div>
);

export const AffiliateBannerSkeleton: React.FC = () => (
  <div className="bento-card p-4 space-y-2.5">
    <SkeletonBox className="h-5 w-24" />
    <SkeletonBox className="h-4 w-1/2" />
    <SkeletonBox className="h-3 w-5/6" />
  </div>
);

export const DetailPageSkeleton: React.FC<{ maxWidthClass?: string }> = ({
  maxWidthClass = 'max-w-4xl',
}) => (
  <div className={`${maxWidthClass} mx-auto space-y-6`}>
    <SkeletonBox className="h-4 w-28" />
    <div className="bento-card p-6 md:p-8 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2 flex-1">
          <SkeletonBox className="h-3 w-24" />
          <SkeletonBox className="h-8 w-3/4" />
          <SkeletonBox className="h-4 w-1/2" />
        </div>
        <SkeletonBox className="h-8 w-28" />
      </div>
      <SkeletonBox className="aspect-video max-h-72 w-full rounded-xl" />
      <div className="space-y-2.5 pt-2">
        <SkeletonBox className="h-3.5 w-full" />
        <SkeletonBox className="h-3.5 w-11/12" />
        <SkeletonBox className="h-3.5 w-10/12" />
        <SkeletonBox className="h-3.5 w-4/5" />
      </div>
    </div>
  </div>
);

export const AdminKpiSkeleton: React.FC = () => (
  <div className="bento-card p-5 space-y-3">
    <div className="flex items-center justify-between">
      <SkeletonBox className="h-3.5 w-28" />
      <SkeletonBox className="h-4 w-4" />
    </div>
    <SkeletonBox className="h-7 w-14" />
    <SkeletonBox className="h-3.5 w-32" />
  </div>
);

export const AdminRowSkeleton: React.FC<{ withThumb?: boolean }> = ({ withThumb = false }) => (
  <div className="bento-card p-4 flex items-center justify-between gap-4">
    <div className="flex items-center gap-3 flex-1 min-w-0">
      {withThumb && <SkeletonBox className="h-12 w-20 rounded-md shrink-0" />}
      <div className="space-y-2 flex-1 min-w-0">
        <SkeletonBox className="h-4 w-2/3" />
        <SkeletonBox className="h-3 w-1/3" />
      </div>
    </div>
    <div className="flex items-center gap-2">
      <SkeletonBox className="h-8 w-24 rounded-lg" />
      <SkeletonBox className="h-8 w-8 rounded-lg" />
    </div>
  </div>
);

export const AdminDashboardSkeleton: React.FC = () => (
  <div className="space-y-8">
    <div className="flex items-center justify-between">
      <div className="space-y-2">
        <SkeletonBox className="h-7 w-40" />
        <SkeletonBox className="h-3.5 w-48" />
      </div>
      <SkeletonBox className="h-8 w-24 rounded-lg" />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <AdminKpiSkeleton />
      <AdminKpiSkeleton />
      <AdminKpiSkeleton />
    </div>
  </div>
);

export const PageRouteFallback: React.FC = () => (
  <div className="space-y-6">
    <div className="space-y-2">
      <SkeletonBox className="h-7 w-56" />
      <SkeletonBox className="h-4 w-80 max-w-full" />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <ProductCardSkeleton />
      <ProductCardSkeleton />
      <ProductCardSkeleton />
      <ProductCardSkeleton />
    </div>
  </div>
);
