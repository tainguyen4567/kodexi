import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  Check,
  Clock,
  ExternalLink,
  Eye,
  Share2,
  Sparkles,
  Star,
} from 'lucide-react';
import { postService } from '../services/postService';
import { affiliateService } from '../services/affiliateService';
import { AffiliateLink, Post } from '../types';
import { formatDate } from '../utils/format';
import { AffiliateBanner } from '../components/blog/AffiliateBanner';
import { MarkdownContent } from '../components/blog/MarkdownContent';
import { CoffeeDonateBar } from '../components/monetization/CoffeeDonateBar';
import { AdSlot } from '../components/monetization/AdSlot';
import { SeoHead } from '../components/common/SeoHead';
import { DetailPageSkeleton } from '../components/common/Skeleton';
import { FeedbackSection } from '../components/common/FeedbackSection';

export const PostDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const cachedPost = slug ? postService.getCachedBySlug(slug) : null;
  const cachedPosts = postService.getCachedPublic();
  const cachedAffiliates = affiliateService.getCachedPublic();

  const [post, setPost] = useState<Post | null>(cachedPost);
  const [relatedPosts, setRelatedPosts] = useState<Post[]>(
    cachedPosts ? cachedPosts.filter((p) => p.slug !== slug).slice(0, 3) : []
  );
  const [fallbackSponsor, setFallbackSponsor] = useState<AffiliateLink | null>(
    cachedAffiliates?.[0] ?? null
  );
  const [loading, setLoading] = useState(!cachedPost);
  const [copiedLink, setCopiedLink] = useState(false);
  const [feedbackStats, setFeedbackStats] = useState<{
    averageRating: number;
    totalCount: number;
  }>({ averageRating: 0, totalCount: 0 });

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

    postService
      .listPublic((list) => setRelatedPosts(list.filter((p) => p.slug !== slug).slice(0, 3)))
      .then((list) => setRelatedPosts(list.filter((p) => p.slug !== slug).slice(0, 3)))
      .catch(() => {});

    affiliateService
      .listPublic((list) => setFallbackSponsor(list[0] || null))
      .then((list) => setFallbackSponsor(list[0] || null))
      .catch(() => {});
  }, [slug]);

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1600);
  };

  if (loading) return <DetailPageSkeleton maxWidthClass="w-full" />;
  if (!post) return <div className="text-sm text-red-400">Không tìm thấy bài viết.</div>;

  const authorName = post.author?.name || 'Kodexi Editorial';
  const authorInitials =
    authorName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'KX';
  const activeSponsor = post.affiliateLink || fallbackSponsor;

  return (
    <article className="w-full space-y-8">
      <SeoHead
        title={post.title}
        description={post.excerpt || post.content.slice(0, 155)}
        path={`/blog/${post.slug}`}
        type="article"
        image={post.coverImage || undefined}
      />

      {/* Top Breadcrumb & Share Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-white/80 dark:bg-[#111118]/80 px-3 py-1.5 text-zinc-600 dark:text-zinc-300 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại Tech Blog
          </Link>
          <span className="text-zinc-400">/</span>
          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[260px]">
            {post.slug}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="#feedback-section"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-white/80 dark:bg-[#111118]/80 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40"
          >
            <Star className="h-3.5 w-3.5 text-amber-500 dark:text-[#D4AF37]" />
            Đánh giá ({feedbackStats.totalCount})
          </a>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-white/80 dark:bg-[#111118]/80 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40"
          >
            {copiedLink ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            {copiedLink ? 'Đã sao chép' : 'Chia sẻ'}
          </button>
        </div>
      </div>

      {/* Main 12-Col Editorial Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Article Column */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {/* Article Hero Header */}
          <header className="bento-card p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-500 dark:text-zinc-400">
              {post.isAiGenerated && (
                <span className="inline-flex items-center gap-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                  <Sparkles className="h-3 w-3" />
                  AI Tech Digest
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(post.publishedAt || post.createdAt)}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {post.readingTime} phút đọc
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {post.views.toLocaleString('vi-VN')} lượt xem
              </span>
              {feedbackStats.totalCount > 0 && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 text-amber-700 dark:text-[#F3E5AB]">
                    <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500 dark:fill-[#D4AF37] dark:text-[#D4AF37]" />
                    {feedbackStats.averageRating.toFixed(1)} ({feedbackStats.totalCount})
                  </span>
                </>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-semibold leading-[1.18] tracking-tight text-zinc-900 dark:text-[#F5F2EA]">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {post.excerpt}
              </p>
            )}

            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-[#0B0B11] px-2.5 py-1 text-xs font-mono text-zinc-600 dark:text-zinc-300"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {post.coverImage && (
              <div className="overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-900/40">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  onError={(e) => {
                    e.currentTarget.parentElement!.style.display = 'none';
                  }}
                  className="w-full aspect-[16/9] max-h-[420px] object-cover"
                />
              </div>
            )}
          </header>

          {/* Rendered Markdown Body */}
          <div className="bento-card p-6 sm:p-8">
            <MarkdownContent content={post.content} />

            {post.sourceUrl && (
              <div className="mt-6 border-t border-zinc-200 dark:border-white/[0.08] pt-4 flex items-center justify-between gap-3 text-xs text-zinc-500">
                <span>Nguồn tham khảo gốc:</span>
                <a
                  href={post.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-amber-700 dark:text-[#F3E5AB] hover:underline truncate max-w-md"
                >
                  {post.sourceUrl}
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>
            )}
          </div>

          {/* Community Feedback & Comments */}
          <FeedbackSection
            targetType="POST"
            targetId={post.id}
            sectionTitle="Bình luận & Đánh giá bài viết"
            verifiedBadgeLabel="Thành viên Kodexi"
            placeholder="Đặt câu hỏi hoặc chia sẻ góc nhìn kỹ thuật của bạn về bài viết này..."
            onSummaryChange={setFeedbackStats}
          />
        </div>

        {/* Right Sticky Reading Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
          {/* Author Card */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full border border-amber-600/35 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/15 flex items-center justify-center font-serif font-bold text-amber-800 dark:text-[#F3E5AB]">
                {post.author?.avatarUrl ? (
                  <img
                    src={post.author.avatarUrl}
                    alt={authorName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  authorInitials
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  Tác giả bài viết
                </p>
                <p className="text-sm font-semibold text-zinc-900 dark:text-[#F5F2EA] truncate">
                  {authorName}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-[#0B0B11]/80 p-3">
                <p className="text-zinc-500">Thời gian đọc</p>
                <p className="mt-0.5 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                  ~{post.readingTime} phút
                </p>
              </div>
              <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-[#0B0B11]/80 p-3">
                <p className="text-zinc-500">Lượt đọc</p>
                <p className="mt-0.5 font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                  {post.views.toLocaleString('vi-VN')}
                </p>
              </div>
            </div>

            <Link
              to={post.author?.id ? `/u/${post.author.id}` : '/blog'}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.1] px-4 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors"
            >
              <BookOpen className="h-3.5 w-3.5 text-amber-600 dark:text-[#D4AF37]" />
              Xem hồ sơ tác giả
            </Link>
          </div>

          {activeSponsor && (
            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                Tài nguyên đề xuất trong bài
              </p>
              <AffiliateBanner
                code={activeSponsor.code}
                name={activeSponsor.name}
                description={activeSponsor.description}
                category={activeSponsor.category}
              />
            </div>
          )}
        </aside>
      </div>

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-500">
                KODEXI TECH BLOG
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                Bài viết liên quan
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-amber-700 dark:text-[#F3E5AB] hover:underline"
            >
              Xem tất cả
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedPosts.map((item) => (
              <Link
                key={item.id}
                to={`/blog/${item.slug}`}
                className="bento-card-hover p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-500">
                    <span>{formatDate(item.publishedAt || item.createdAt)}</span>
                    <span>•</span>
                    <span>{item.readingTime} phút đọc</span>
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base text-zinc-900 dark:text-[#F5F2EA] line-clamp-2">
                    {item.title}
                  </h3>
                  {item.excerpt && (
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                      {item.excerpt}
                    </p>
                  )}
                </div>
                <span className="text-xs font-medium text-amber-700 dark:text-[#F3E5AB]">
                  Đọc tiếp →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <CoffeeDonateBar />
      <AdSlot label="Kodexi Blog Sponsor" />
    </article>
  );
};
