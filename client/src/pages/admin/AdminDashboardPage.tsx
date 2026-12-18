import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Code2,
  Download,
  ExternalLink,
  FileText,
  Gamepad2,
  Layers,
  Link2,
  LogOut,
  Package,
  Plus,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../services/productService';
import { postService } from '../../services/postService';
import { affiliateService } from '../../services/affiliateService';
import { AffiliateLink, Post, Product } from '../../types';
import { formatVND } from '../../utils/format';
import { AdminKpiSkeleton } from '../../components/common/Skeleton';
import { AdminShell } from '../../components/admin/AdminShell';

type ScopeTab = 'all' | 'code' | 'games' | 'blog';

export const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const cachedProds = productService.getCachedAdmin('SOURCE_CODE');
  const cachedGames = productService.getCachedAdmin('GAME');
  const cachedPosts = postService.getCachedAdmin();
  const cachedAffs = affiliateService.getCachedAdmin();
  const hasAllCached = Boolean(cachedProds && cachedGames && cachedPosts && cachedAffs);

  const [products, setProducts] = useState<Product[]>(cachedProds ?? []);
  const [games, setGames] = useState<Product[]>(cachedGames ?? []);
  const [posts, setPosts] = useState<Post[]>(cachedPosts ?? []);
  const [affiliates, setAffiliates] = useState<AffiliateLink[]>(cachedAffs ?? []);
  const [loading, setLoading] = useState(!hasAllCached);
  const [scope, setScope] = useState<ScopeTab>('all');

  useEffect(() => {
    Promise.all([
      productService.listAdmin(setProducts, 'SOURCE_CODE'),
      productService.listAdmin(setGames, 'GAME'),
      postService.listAdmin(setPosts),
      affiliateService.listAdmin(setAffiliates),
    ])
      .then(([prods, gms, pst, affs]) => {
        setProducts(prods);
        setGames(gms);
        setPosts(pst);
        setAffiliates(affs);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const codeDownloads = products.reduce((sum, p) => sum + p.downloadCount, 0);
    const gameDownloads = games.reduce((sum, g) => sum + g.downloadCount, 0);
    const postViews = posts.reduce((sum, p) => sum + p.views, 0);
    const affiliateClicks = affiliates.reduce((sum, a) => sum + a.clicks, 0);
    const totalInteractions = codeDownloads + gameDownloads + postViews + affiliateClicks;

    const publishedItems =
      products.filter((p) => p.isPublished).length +
      games.filter((g) => g.isPublished).length +
      posts.filter((p) => p.status === 'PUBLISHED').length;
    const totalItems = products.length + games.length + posts.length;
    const publishedPct = totalItems > 0 ? Math.round((publishedItems / totalItems) * 100) : 0;

    const activeAffiliates = affiliates.filter((a) => a.isActive).length;
    const paidGames = games.filter((g) => g.price > 0).length;
    const draftPosts = posts.filter((p) => p.status === 'DRAFT').length;

    const topProductOrGame = [...products, ...games].sort(
      (a, b) => b.downloadCount - a.downloadCount
    )[0];
    const topAffiliate = [...affiliates].sort((a, b) => b.clicks - a.clicks)[0];

    const recentFeed = [
      ...products.slice(0, 3).map((p) => ({
        id: `prod-${p.id}`,
        title: p.title,
        subtitle: `/${p.slug} • Source Code`,
        thumb: p.thumbnailUrl,
        metric: formatVND(p.price),
        badge: p.isPublished ? 'PUBLISHED' : 'HIDDEN',
        badgeTone: p.isPublished ? 'emerald' : 'zinc',
        to: '/admin/products',
      })),
      ...games.slice(0, 3).map((g) => ({
        id: `game-${g.id}`,
        title: g.title,
        subtitle: `/games/${g.slug} • ${g.downloadCount} lượt chơi/tải`,
        thumb: g.thumbnailUrl,
        metric: g.price === 0 ? '0đ' : formatVND(g.price),
        badge: g.price > 0 ? 'PAID' : 'FREE',
        badgeTone: g.price > 0 ? 'gold' : 'emerald',
        to: '/admin/games',
      })),
      ...posts.slice(0, 3).map((post) => ({
        id: `post-${post.id}`,
        title: post.title,
        subtitle: `/blog/${post.slug} • ${post.views} views`,
        thumb: post.coverImage,
        metric: `${post.readingTime} phút`,
        badge: post.status,
        badgeTone: post.status === 'PUBLISHED' ? 'emerald' : 'gold',
        to: '/admin/posts',
      })),
    ].slice(0, 5);

    return {
      codeDownloads,
      gameDownloads,
      postViews,
      affiliateClicks,
      totalInteractions,
      publishedPct,
      totalItems,
      activeAffiliates,
      paidGames,
      draftPosts,
      topProductOrGame,
      topAffiliate,
      recentFeed,
    };
  }, [products, games, posts, affiliates]);

  const scopeValue =
    scope === 'code'
      ? stats.codeDownloads
      : scope === 'games'
        ? stats.gameDownloads
        : scope === 'blog'
          ? stats.postViews
          : stats.totalInteractions;

  const scopeLabel =
    scope === 'code'
      ? 'LƯỢT TẢI SOURCE CODE'
      : scope === 'games'
        ? 'LƯỢT TẢI & CHƠI GAME STORE'
        : scope === 'blog'
          ? 'LƯỢT ĐỌC TECH BLOG'
          : 'TỔNG TƯƠNG TÁC HỆ SINH THÁI';

  const ringCircumference = 2 * Math.PI * 20;
  const ringOffset = ringCircumference * (1 - stats.publishedPct / 100);

  return (
    <AdminShell
      pathLabel="/admin · v2.0"
      title="Tổng quan Hệ sinh thái"
      subtitle={`Xin chào, ${user?.name || user?.email}`}
      showBackToDashboard={false}
      actions={
        <>
          <Link
            to="/admin/posts"
            className="gold-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            Xuất bản mới
          </Link>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-white/[0.1] px-3.5 py-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 hover:text-red-500 dark:hover:text-red-400 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Đăng xuất
          </button>
        </>
      }
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <AdminKpiSkeleton />
          <AdminKpiSkeleton />
          <AdminKpiSkeleton />
          <AdminKpiSkeleton />
        </div>
      ) : (
        <>
          {/* TOP BENTO GRID: ANALYTICS CURVE + 3 KPI CARDS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left Large Analytics Bento */}
            <div className="lg:col-span-7 bento-card p-5 sm:p-6 flex flex-col justify-between space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                    {scopeLabel}
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-3">
                    <span className="font-mono text-3xl sm:text-4xl font-bold text-zinc-900 dark:text-[#F5F2EA]">
                      {scopeValue.toLocaleString('vi-VN')}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <TrendingUp className="h-3.5 w-3.5" />
                      Realtime
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200 dark:border-white/[0.1] bg-zinc-100/80 dark:bg-[#0B0B11] p-1">
                  {(
                    [
                      { id: 'all', label: 'Tất cả' },
                      { id: 'code', label: 'Code' },
                      { id: 'games', label: 'Game' },
                      { id: 'blog', label: 'Blog' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setScope(item.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        scope === item.id
                          ? 'bg-zinc-900 text-white dark:bg-[#D4AF37] dark:text-[#09090D] font-semibold'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <svg viewBox="0 0 560 130" className="w-full h-32 overflow-visible" aria-hidden="true">
                <defs>
                  <linearGradient id="adminGoldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {[30, 62, 94].map((y) => (
                  <line
                    key={y}
                    x1="0"
                    y1={y}
                    x2="560"
                    y2={y}
                    stroke="currentColor"
                    strokeOpacity="0.08"
                    strokeDasharray="3 4"
                  />
                ))}
                <path
                  d="M 4 106 C 68 98, 108 78, 178 76 C 242 74, 290 54, 358 48 C 422 42, 492 22, 554 14 L 554 126 L 4 126 Z"
                  fill="url(#adminGoldGradient)"
                />
                <path
                  d="M 4 114 C 78 110, 128 96, 200 94 C 272 92, 336 74, 404 72 C 468 70, 512 58, 554 54"
                  fill="none"
                  stroke="#818cf8"
                  strokeWidth="1.8"
                  strokeDasharray="5 5"
                  opacity="0.7"
                />
                <path
                  d="M 4 106 C 68 98, 108 78, 178 76 C 242 74, 290 54, 358 48 C 422 42, 492 22, 554 14"
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="2.8"
                />
                <circle cx="554" cy="14" r="5" fill="#F3E5AB" stroke="#D4AF37" strokeWidth="2" />
              </svg>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-zinc-200/80 dark:border-white/[0.06] text-xs">
                <div className="flex flex-wrap items-center gap-4 text-zinc-600 dark:text-zinc-300 font-mono">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#D4AF37]" />
                    Source Code: {stats.codeDownloads} tải
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-violet-400" />
                    Game Store: {stats.gameDownloads} lượt
                  </span>
                </div>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">
                  --- Affiliate: {stats.affiliateClicks} clicks
                </span>
              </div>
            </div>

            {/* Right 3 Stacked Bento Cards */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              <Link
                to="/admin/games"
                onMouseEnter={() => productService.prefetchAdmin('GAME')}
                className="bento-card-hover p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Tổng lượt tải &amp; chơi thử</p>
                  <p className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-[#F5F2EA]">
                    {(stats.codeDownloads + stats.gameDownloads).toLocaleString('vi-VN')}
                  </p>
                  <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
                    {stats.publishedPct}% nội dung đang xuất bản công khai
                  </p>
                </div>

                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
                  <svg className="h-14 w-14 -rotate-90" viewBox="0 0 48 48">
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.12"
                      strokeWidth="3.5"
                    />
                    <circle
                      cx="24"
                      cy="24"
                      r="20"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="3.5"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                    {stats.publishedPct}%
                  </span>
                </div>
              </Link>

              <Link
                to="/admin/products"
                onMouseEnter={() => productService.prefetchAdmin('SOURCE_CODE')}
                className="bento-card-hover p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Hệ sinh thái Nội dung</p>
                  <p className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-[#F5F2EA]">
                    {stats.totalItems} Mục
                  </p>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {products.length} Code · {games.length} Game ({stats.paidGames} bán) · {posts.length} Blog
                  </p>
                </div>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-700 dark:text-[#D4AF37]">
                  <Layers className="h-5 w-5" />
                </div>
              </Link>

              <Link
                to="/admin/affiliates"
                onMouseEnter={() => affiliateService.prefetchAdmin()}
                className="bento-card-hover p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Affiliate &amp; Lượt đọc Blog</p>
                  <p className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-amber-700 dark:text-[#F3E5AB]">
                    {stats.affiliateClicks.toLocaleString('vi-VN')} Clicks
                  </p>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {stats.activeAffiliates}/{affiliates.length} link đang bật · {stats.postViews} lượt đọc
                  </p>
                </div>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-600/25 dark:border-white/[0.1] bg-zinc-100 dark:bg-white/[0.04] text-amber-700 dark:text-[#F3E5AB]">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </Link>
            </div>
          </div>

          {/* BOTTOM BENTO GRID: RECENT ITEMS FEED + SPOTLIGHT CARD */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-7 bento-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl sm:text-2xl font-semibold">
                  Danh mục Nội dung Gần đây
                </h2>
                <span className="text-xs font-mono text-amber-700 dark:text-[#D4AF37]">
                  {stats.draftPosts > 0 ? `${stats.draftPosts} bài nháp chờ duyệt` : 'Đồng bộ trực tiếp'}
                </span>
              </div>

              {stats.recentFeed.length === 0 ? (
                <p className="text-sm text-zinc-500 py-6 text-center">
                  Chưa có sản phẩm, game hoặc bài viết nào trong hệ thống.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {stats.recentFeed.map((item) => (
                    <Link
                      key={item.id}
                      to={item.to}
                      className="rounded-xl border border-zinc-200/80 dark:border-white/[0.06] bg-zinc-50/80 dark:bg-[#0B0B11] px-4 py-3 flex items-center justify-between gap-3 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {item.thumb ? (
                          <img
                            src={item.thumb}
                            alt={item.title}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                            className="h-10 w-14 rounded-lg object-cover border border-zinc-200 dark:border-white/[0.08] shrink-0"
                          />
                        ) : (
                          <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#14141E]">
                            <Code2 className="h-4 w-4 text-amber-700 dark:text-[#D4AF37]" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate text-zinc-900 dark:text-zinc-100">
                            {item.title}
                          </p>
                          <p className="text-xs font-mono text-zinc-500 truncate">{item.subtitle}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span className="font-mono text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200">
                          {item.metric}
                        </span>
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-mono font-semibold ${
                            item.badgeTone === 'emerald'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                              : item.badgeTone === 'gold'
                                ? 'bg-amber-500/15 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#F3E5AB] border border-amber-500/30 dark:border-[#D4AF37]/30'
                                : 'bg-zinc-500/15 text-zinc-500 border border-zinc-500/30'
                          }`}
                        >
                          {item.badge}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Right Spotlight Card */}
            <div className="lg:col-span-5 bento-card p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl sm:text-2xl font-semibold">Tâm điểm Hệ sinh thái</h2>
                <Link
                  to={stats.topProductOrGame?.category === 'GAME' ? '/admin/games' : '/admin/products'}
                  className="text-xs font-medium text-amber-700 dark:text-[#D4AF37] hover:underline inline-flex items-center gap-1"
                >
                  Mở CMS
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {stats.topProductOrGame ? (
                <Link
                  to={
                    stats.topProductOrGame.category === 'GAME'
                      ? `/games/${stats.topProductOrGame.slug}`
                      : `/store/${stats.topProductOrGame.slug}`
                  }
                  target="_blank"
                  className="relative h-44 rounded-xl overflow-hidden border border-zinc-200 dark:border-white/[0.08] bg-zinc-900 group block"
                >
                  {stats.topProductOrGame.thumbnailUrl ? (
                    <img
                      src={stats.topProductOrGame.thumbnailUrl}
                      alt={stats.topProductOrGame.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center bg-gradient-to-br from-indigo-950 via-zinc-900 to-zinc-950">
                      <Sparkles className="h-10 w-10 text-[#D4AF37]/40" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {stats.topProductOrGame.title}
                      </p>
                      <p className="text-xs font-mono text-zinc-300">
                        {stats.topProductOrGame.downloadCount} lượt tải/chơi ·{' '}
                        {formatVND(stats.topProductOrGame.price)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md bg-black/70 border border-[#D4AF37]/40 px-2 py-0.5 text-[11px] font-mono text-[#F3E5AB]">
                      #1 {stats.topProductOrGame.category === 'GAME' ? 'Game' : 'Code'}
                    </span>
                  </div>
                </Link>
              ) : (
                <div className="h-44 rounded-xl border border-dashed border-zinc-300 dark:border-white/[0.1] flex items-center justify-center text-sm text-zinc-500">
                  Chưa có sản phẩm nổi bật
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-zinc-200/80 dark:border-white/[0.06] text-xs font-mono">
                <span className="text-zinc-500 truncate">
                  Top Affiliate:{' '}
                  <strong className="text-zinc-800 dark:text-zinc-200">
                    {stats.topAffiliate ? `/api/go/${stats.topAffiliate.code}` : 'Chưa có'}
                  </strong>
                </span>
                {stats.topAffiliate && (
                  <span className="text-emerald-700 dark:text-emerald-400 shrink-0 font-semibold">
                    {stats.topAffiliate.clicks} clicks
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* QUICK ACCESS 4 MODULE CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              to="/admin/products"
              onMouseEnter={() => productService.prefetchAdmin('SOURCE_CODE')}
              className="bento-card-hover p-5 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Source Code Store</p>
                <p className="text-xl font-bold mt-1">{products.length} sản phẩm</p>
                <p className="text-xs text-amber-700 dark:text-[#D4AF37] mt-1 font-medium">
                  Quản lý Source Code →
                </p>
              </div>
              <Package className="h-6 w-6 text-amber-700 dark:text-[#D4AF37]" />
            </Link>

            <Link
              to="/admin/games"
              onMouseEnter={() => productService.prefetchAdmin('GAME')}
              className="bento-card-hover p-5 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Game Store ({stats.paidGames} đang bán)
                </p>
                <p className="text-xl font-bold mt-1">{games.length} tựa game</p>
                <p className="text-xs text-violet-600 dark:text-violet-400 mt-1 font-medium">
                  Quản lý &amp; Set giá Game →
                </p>
              </div>
              <Gamepad2 className="h-6 w-6 text-violet-600 dark:text-violet-400" />
            </Link>

            <Link
              to="/admin/posts"
              onMouseEnter={() => postService.prefetchAdmin()}
              className="bento-card-hover p-5 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Tech Blog &amp; AI Sync</p>
                <p className="text-xl font-bold mt-1">{posts.length} bài viết</p>
                <p className="text-xs text-sky-600 dark:text-sky-400 mt-1 font-medium">
                  Quản lý Bài viết →
                </p>
              </div>
              <FileText className="h-6 w-6 text-sky-600 dark:text-sky-400" />
            </Link>

            <Link
              to="/admin/affiliates"
              onMouseEnter={() => affiliateService.prefetchAdmin()}
              className="bento-card-hover p-5 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Affiliate ({stats.affiliateClicks} clicks)
                </p>
                <p className="text-xl font-bold mt-1">{affiliates.length} liên kết</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 font-medium">
                  Quản lý Link /api/go →
                </p>
              </div>
              <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <Download className="h-5 w-5 hidden" />
                <ExternalLink className="h-4 w-4 hidden" />
                <Link2 className="h-6 w-6" />
              </div>
            </Link>
          </div>
        </>
      )}
    </AdminShell>
  );
};
