import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { postService } from '../services/postService';
import { Post } from '../types';
import { formatDate } from '../utils/format';
import { AffiliateBanner } from '../components/blog/AffiliateBanner';
import { CoffeeDonateBar } from '../components/monetization/CoffeeDonateBar';
import { AdSlot } from '../components/monetization/AdSlot';
import { SeoHead } from '../components/common/SeoHead';
import { DetailPageSkeleton } from '../components/common/Skeleton';

export const PostDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const cachedPost = slug ? postService.getCachedBySlug(slug) : null;
  const [post, setPost] = useState<Post | null>(cachedPost);
  const [loading, setLoading] = useState(!cachedPost);

  useEffect(() => {
    if (!slug) return;
    const preCached = postService.getCachedBySlug(slug);
    setPost(preCached);
    setLoading(!preCached);

    postService
      .getBySlug(slug, setPost)
      .then(setPost)
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <DetailPageSkeleton maxWidthClass="max-w-3xl" />;
  if (!post) return <div className="text-sm text-red-400">Không tìm thấy bài viết.</div>;

  return (
    <article className="max-w-3xl mx-auto space-y-6">
      <SeoHead
        title={post.title}
        description={post.excerpt || post.content.slice(0, 155)}
        path={`/blog/${post.slug}`}
        type="article"
        image={post.coverImage || undefined}
      />
      <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Quay lại Blog
      </Link>

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-zinc-500">
          <span>{formatDate(post.publishedAt || post.createdAt)}</span>
          <span>•</span>
          <span>{post.readingTime} phút đọc</span>
          <span>•</span>
          <span>{post.views} lượt xem</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold leading-snug">{post.title}</h1>
        <div className="flex flex-wrap gap-1.5">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-zinc-200 dark:border-zinc-800 px-2.5 py-0.5 text-xs text-zinc-500"
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {post.coverImage && (
        <div className="overflow-hidden rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900/40">
          <img
            src={post.coverImage}
            alt={post.title}
            onError={(e) => {
              e.currentTarget.parentElement!.style.display = 'none';
            }}
            className="w-full max-h-72 sm:max-h-80 object-cover"
          />
        </div>
      )}

      <div className="bento-card p-6 md:p-8 whitespace-pre-wrap text-sm sm:text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
        {post.content}
      </div>

      {post.affiliateLink && (
        <div className="space-y-2 pt-2">
          <p className="text-xs font-medium text-zinc-500">Tài nguyên đề xuất trong bài:</p>
          <AffiliateBanner
            code={post.affiliateLink.code}
            name={post.affiliateLink.name}
            description={post.affiliateLink.description}
            category={post.affiliateLink.category}
          />
        </div>
      )}

      <CoffeeDonateBar />
      <AdSlot label="Kodexi Blog Sponsor" />
    </article>
  );
};
