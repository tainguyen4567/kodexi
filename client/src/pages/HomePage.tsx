import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Braces,
  Calculator,
  Code2,
  Cpu,
  ExternalLink,
  Flame,
  Gamepad2,
  Image as ImageIcon,
  Layers,
  Play,
  QrCode,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { homeService } from '../services/homeService';
import { productService } from '../services/productService';
import { postService } from '../services/postService';
import { AffiliateLink, Post, Product } from '../types';
import { formatVND } from '../utils/format';
import { AffiliateBanner } from '../components/blog/AffiliateBanner';
import { SeoHead } from '../components/common/SeoHead';
import { Tilt3DCard } from '../components/common/Tilt3DCard';
import {
  AffiliateBannerSkeleton,
  PostCardSkeleton,
  ProductCardSkeleton,
} from '../components/common/Skeleton';

const QUICK_TOOLS = [
  {
    name: 'QR gắn Logo',
    desc: 'Tùy chỉnh màu & chèn logo nét cao',
    slug: 'tao-ma-qr-gan-logo',
    icon: <QrCode className="h-4 w-4 text-amber-700 dark:text-[#D4AF37]" />,
  },
  {
    name: 'Nén ảnh WebP',
    desc: 'Giảm dung lượng giữ nguyên độ nét',
    slug: 'nen-anh-webp',
    icon: <ImageIcon className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />,
  },
  {
    name: 'JSON / SQL Format',
    desc: 'Làm đẹp & validate JSON, SQL',
    slug: 'format-json-sql',
    icon: <Braces className="h-4 w-4 text-amber-700 dark:text-amber-400" />,
  },
  {
    name: 'Lương Gross → Net',
    desc: 'Tính BHXH, BHYT & Thuế TNCN',
    slug: 'tinh-luong-gross-net',
    icon: <Calculator className="h-4 w-4 text-sky-700 dark:text-sky-400" />,
  },
];

export const HomePage: React.FC = () => {
  const initial = homeService.getCached();
  const [products, setProducts] = useState<Product[]>(initial?.products ?? []);
  const [games, setGames] = useState<Product[]>(initial?.games ?? []);
  const [posts, setPosts] = useState<Post[]>(initial?.posts ?? []);
  const [affiliates, setAffiliates] = useState<AffiliateLink[]>(initial?.affiliates ?? []);
  const [loading, setLoading] = useState(!initial);

  useEffect(() => {
    homeService
      .getHome((fresh) => {
        setProducts(fresh.products);
        setGames(fresh.games || []);
        setPosts(fresh.posts);
        setAffiliates(fresh.affiliates);
      })
      .then((data) => {
        setProducts(data.products);
        setGames(data.games || []);
        setPosts(data.posts);
        setAffiliates(data.affiliates);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const topTrending = useMemo(() => {
    const items = [
      ...products.map((p) => ({
        id: `prod-${p.id}`,
        title: p.title,
        to: `/store/${p.slug}`,
        metric: p.downloadCount,
        metricLabel: `${p.downloadCount} lượt tải`,
        badge: p.price === 0 ? 'Miễn phí 0đ' : formatVND(p.price),
        kind: 'Source Code',
      })),
      ...games.map((g) => ({
        id: `game-${g.id}`,
        title: g.title,
        to: `/games/${g.slug}`,
        metric: g.downloadCount,
        metricLabel: `${g.downloadCount} lượt chơi`,
        badge: g.price === 0 ? 'Chơi thử 0đ' : formatVND(g.price),
        kind: 'Game',
      })),
      ...posts.map((post) => ({
        id: `post-${post.id}`,
        title: post.title,
        to: `/blog/${post.slug}`,
        metric: post.views,
        metricLabel: `${post.views} lượt đọc`,
        badge: `${post.readingTime} phút`,
        kind: 'Blog',
      })),
    ];

    return items.sort((a, b) => b.metric - a.metric).slice(0, 4);
  }, [products, games, posts]);

  const totalInteractions = useMemo(() => {
    const downloads = [...products, ...games].reduce((sum, item) => sum + item.downloadCount, 0);
    const views = posts.reduce((sum, post) => sum + post.views, 0);
    return downloads + views;
  }, [products, games, posts]);

  const maxTrendingMetric = Math.max(1, ...topTrending.map((t) => t.metric));

  const featuredProduct = products[0];
  const restProducts = products.slice(1, 5);
  const featuredGame = games[0];
  const restGames = games.slice(1, 5);
  const featuredPost = posts[0];
  const restPosts = posts.slice(1, 5);

  return (
    <div className="space-y-12">
      <SeoHead
        title="Kodexi — Source Code thực chiến, Game Store, 20 Dev Tools miễn phí & Tech Blog"
        description="Nền tảng cung cấp Source Code TypeScript/React/Node.js, Game chơi thử & bản quyền, 20 công cụ online miễn phí 100% Client-Side và bài viết kỹ thuật lập trình."
        path="/"
      />

      {/* 1. LUXURY 3D HERO SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-center pt-1 pb-2">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-medium text-amber-800 dark:text-[#F3E5AB]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Nền tảng Source Code, Game Studio, Dev Tools &amp; Tech Blog
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight leading-[1.1]">
            Xây dựng sản phẩm
            <br />
            nhanh hơn với <span className="italic gold-gradient-text">Kodexi</span>
          </h1>

          <p className="text-zinc-600 dark:text-zinc-400 max-w-2xl text-sm sm:text-base leading-relaxed">
            Hệ sinh thái tinh gọn dành cho lập trình viên Việt Nam: kho Source Code chuẩn
            production, Game Studio chơi thử trực tiếp, 20 công cụ Web Tools chạy 100%
            Client-Side bảo mật tuyệt đối và chuyên trang Tech Blog chuyên sâu.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/store"
              className="gold-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              Khám phá Source Code
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 dark:border-white/[0.12] bg-white dark:bg-[#111118]/80 px-4 py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-100 hover:border-amber-600/45 dark:hover:border-[#D4AF37]/40 shadow-sm transition-colors"
            >
              <Wrench className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              Dùng Web Tools miễn phí
            </Link>
            <Link
              to="/games"
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-600/30 dark:border-violet-500/25 bg-violet-500/10 px-4 py-2.5 text-sm font-medium text-violet-700 dark:text-violet-400 hover:bg-violet-500/20 transition-colors"
            >
              <Gamepad2 className="h-4 w-4" />
              Game Store
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-3 border-t border-zinc-200 dark:border-white/[0.06] max-w-xl">
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                20+
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Công cụ Client-Side</p>
            </div>
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                100%
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Xử lý tại trình duyệt</p>
            </div>
            <div>
              <p className="font-serif text-2xl sm:text-3xl font-semibold gold-gradient-text">
                VietQR
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Giao hàng tự động</p>
            </div>
          </div>
        </div>

        {/* 3D Interactive Obsidian Showcase Card */}
        <div className="lg:col-span-5">
          <Tilt3DCard maxTilt={5}>
            <div className="bento-card p-5 space-y-3.5 border-[#D4AF37]/25 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.7)]">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-zinc-200/70 dark:border-white/[0.06]">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 font-mono text-xs text-zinc-500">
                    kodexi-stack.ts
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Client-Side Verified
                </span>
              </div>

              <pre className="rounded-xl border border-zinc-200/70 dark:border-white/[0.06] bg-zinc-950/90 p-3.5 text-xs font-mono leading-relaxed overflow-x-auto text-zinc-300">
                <code>
                  <span className="text-zinc-500">// Khởi tạo hệ sinh thái Kodexi</span>
                  {'\n'}
                  <span className="text-violet-400">export const</span>{' '}
                  <span className="text-[#F3E5AB]">kodexiStack</span> = {'{\n'}
                  {'  '}source: <span className="text-emerald-400">'production-ready'</span>,{'\n'}
                  {'  '}games: <span className="text-emerald-400">'web-trial &amp; apk'</span>,{'\n'}
                  {'  '}tools: <span className="text-amber-300">20</span>,{' '}
                  <span className="text-zinc-500">// 0ms Server Latency</span>
                  {'\n'}
                  {'  '}privacy: <span className="text-emerald-400">'100% Browser-Only'</span>,{'\n'}
                  {'}'};
                </code>
              </pre>

              <div className="grid grid-cols-2 gap-3">
                <Link
                  to="/tools/tao-ma-qr-gan-logo"
                  className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.02] p-3 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors flex items-center gap-2.5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10">
                    <QrCode className="h-4 w-4 text-amber-700 dark:text-[#D4AF37]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold truncate">QR gắn Logo</p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Miễn phí 0đ</p>
                  </div>
                </Link>

                <Link
                  to="/games"
                  className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-white/[0.02] p-3 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors flex items-center gap-2.5"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-violet-600/25 dark:border-violet-500/30 bg-violet-500/10">
                    <Gamepad2 className="h-4 w-4 text-violet-700 dark:text-violet-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold truncate">Game Studio</p>
                    <p className="text-xs text-amber-700 dark:text-[#D4AF37] font-medium">Chơi thử &amp; Bán</p>
                  </div>
                </Link>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </section>

      {/* 2. LIVE ECOSYSTEM PULSE & TOP RANKING BENTO */}
      <section className="bento-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-600/35 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-2.5 py-0.5 text-xs font-mono uppercase tracking-wider text-amber-800 dark:text-[#D4AF37]">
              <Flame className="h-3.5 w-3.5" />
              Xu hướng
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-semibold">
              Nổi bật trên toàn hệ sinh thái
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono text-zinc-600 dark:text-zinc-500">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              DỮ LIỆU THỜI GIAN THỰC
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Left Gold Curve Summary */}
          <div className="lg:col-span-5 rounded-xl border border-zinc-200 dark:border-white/[0.06] bg-zinc-50 dark:bg-[#0B0B11] p-4 sm:p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-600 dark:text-zinc-400">
                  Tổng lượt tải &amp; lượt đọc hiển thị
                </p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="font-serif text-2xl sm:text-3xl font-bold">
                    {totalInteractions.toLocaleString('vi-VN')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Hoạt động
                  </span>
                </div>
              </div>
              <span className="rounded-lg border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-2.5 py-1 text-xs font-mono text-amber-800 dark:text-[#D4AF37]">
                {products.length + games.length} SP • {posts.length} Bài
              </span>
            </div>

            <svg viewBox="0 0 320 84" className="w-full h-16 overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="kodexiGoldArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 4 68 C 52 66, 76 54, 118 52 C 160 50, 190 36, 234 28 C 266 22, 290 14, 316 12 L 316 80 L 4 80 Z"
                fill="url(#kodexiGoldArea)"
              />
              <path
                d="M 4 68 C 52 66, 76 54, 118 52 C 160 50, 190 36, 234 28 C 266 22, 290 14, 316 12"
                fill="none"
                stroke="#D4AF37"
                strokeWidth="2.2"
              />
              <circle cx="316" cy="12" r="4" fill="#F3E5AB" stroke="#D4AF37" strokeWidth="2" />
            </svg>
          </div>

          {/* Right Live Ranked Items */}
          <div className="lg:col-span-7 space-y-2.5">
            {loading && topTrending.length === 0 ? (
              <div className="space-y-2.5">
                <ProductCardSkeleton />
              </div>
            ) : topTrending.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">
                Chưa có dữ liệu xếp hạng — hãy thêm sản phẩm, game hoặc bài viết trong Admin.
              </p>
            ) : (
              topTrending.map((item, idx) => {
                const widthPct = Math.max(14, Math.round((item.metric / maxTrendingMetric) * 100));
                return (
                  <Link
                    key={item.id}
                    to={item.to}
                    className="block rounded-xl border border-zinc-200 dark:border-white/[0.06] bg-zinc-50 dark:bg-[#0B0B11] px-4 py-3 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-mono font-semibold ${
                            idx === 0
                              ? 'bg-amber-500/20 dark:bg-[#D4AF37]/20 text-amber-800 dark:text-[#D4AF37] border border-amber-600/40 dark:border-[#D4AF37]/40'
                              : 'bg-zinc-200 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-400'
                          }`}
                        >
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-medium truncate">{item.title}</span>
                        <span className="hidden sm:inline text-[10px] font-mono text-zinc-500">
                          • {item.kind}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 font-mono text-[11px]">
                        <span className="text-zinc-600 dark:text-zinc-500">{item.metricLabel}</span>
                        <span className="text-amber-700 dark:text-[#D4AF37] font-medium">{item.badge}</span>
                      </div>
                    </div>
                    <div className="mt-2 h-1 w-full rounded-full bg-zinc-200 dark:bg-white/[0.06] overflow-hidden">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#B47D14] to-[#D4AF37] dark:from-[#D4AF37] dark:to-[#F3E5AB]"
                      />
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* 3. SPLIT SHOWCASE: SOURCE CODE NỔI BẬT | GAME STORE NỔI BẬT */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Digital Source Code Store */}
        <div className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-700 dark:text-[#D4AF37]">
                Digital Store
              </p>
              <h2 className="font-serif text-2xl sm:text-[1.7rem] font-semibold flex items-center gap-2">
                Source Code Nổi Bật
              </h2>
            </div>
            <Link
              to="/store"
              className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-[#D4AF37] inline-flex items-center gap-1 transition-colors"
            >
              Tất cả →
            </Link>
          </div>

          {loading && products.length === 0 ? (
            <div className="space-y-3">
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          ) : products.length === 0 ? (
            <div className="bento-card p-6 text-sm text-zinc-500">
              Chưa có Source Code nào được xuất bản.
            </div>
          ) : (
            <div className="space-y-3">
              {featuredProduct && (
                <Tilt3DCard maxTilt={4}>
                  <Link
                    to={`/store/${featuredProduct.slug}`}
                    onMouseEnter={() => productService.prefetchBySlug(featuredProduct.slug)}
                    className="bento-card-hover block overflow-hidden"
                  >
                    {featuredProduct.thumbnailUrl && (
                      <div className="h-44 sm:h-48 w-full overflow-hidden border-b border-zinc-200/80 dark:border-white/[0.06] bg-zinc-900">
                        <img
                          src={featuredProduct.thumbnailUrl}
                          alt={featuredProduct.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.parentElement!.style.display = 'none';
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-4 sm:p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-amber-500/15 dark:bg-[#D4AF37]/15 border border-amber-600/35 dark:border-[#D4AF37]/35 px-2 py-0.5 text-[11px] font-mono uppercase text-amber-800 dark:text-[#D4AF37]">
                            Flagship
                          </span>
                          <span className="text-xs font-mono text-zinc-500">
                            v{featuredProduct.version}
                          </span>
                        </div>
                        <span
                          className={`rounded-md px-2.5 py-0.5 text-xs font-mono font-semibold ${
                            featuredProduct.price === 0
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-600/30 dark:border-emerald-500/30'
                              : 'bg-[#D4AF37] text-[#09090D]'
                          }`}
                        >
                          {formatVND(featuredProduct.price)}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-base sm:text-lg font-semibold line-clamp-1">
                          {featuredProduct.title}
                        </h3>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                          {featuredProduct.tagline || featuredProduct.description}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap gap-1.5">
                          {featuredProduct.techStack.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="rounded border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 text-xs font-mono text-zinc-600 dark:text-zinc-400"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                        <span className="text-xs sm:text-sm font-medium text-amber-700 dark:text-[#D4AF37]">Xem chi tiết →</span>
                      </div>
                    </div>
                  </Link>
                </Tilt3DCard>
              )}

              {restProducts.map((p) => (
                <Link
                  key={p.id}
                  to={`/store/${p.slug}`}
                  onMouseEnter={() => productService.prefetchBySlug(p.slug)}
                  className="bento-card-hover p-3.5 sm:p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {p.thumbnailUrl ? (
                      <img
                        src={p.thumbnailUrl}
                        alt={p.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="h-11 w-16 rounded-lg object-cover border border-zinc-200 dark:border-white/[0.08] shrink-0"
                      />
                    ) : (
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-amber-600/25 dark:border-[#D4AF37]/25 bg-amber-500/10 dark:bg-[#D4AF37]/10">
                        <Code2 className="h-4 w-4 text-amber-700 dark:text-[#D4AF37]" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-zinc-500">v{p.version}</span>
                        <span className="text-xs text-zinc-500 truncate">
                          {p.techStack.slice(0, 2).join(' • ')}
                        </span>
                      </div>
                      <h3 className="font-semibold text-sm sm:text-base truncate mt-0.5">{p.title}</h3>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-1">
                        {p.tagline || p.description}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 space-y-1">
                    <span
                      className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-mono font-medium ${
                        p.price === 0
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-600/30 dark:border-emerald-500/30'
                          : 'bg-amber-500/15 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#D4AF37] border border-amber-600/30 dark:border-[#D4AF37]/30'
                      }`}
                    >
                      {formatVND(p.price)}
                    </span>
                    <p className="text-xs text-zinc-500">Chi tiết →</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right: Game Studio */}
        <div className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-700 dark:text-[#D4AF37]">
                Game Studio
              </p>
              <h2 className="font-serif text-2xl sm:text-[1.7rem] font-semibold flex items-center gap-2">
                Game Store Nổi Bật
              </h2>
            </div>
            <Link
              to="/games"
              className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-[#D4AF37] inline-flex items-center gap-1 transition-colors"
            >
              Tất cả Game →
            </Link>
          </div>

          {loading && games.length === 0 ? (
            <div className="space-y-3">
              <PostCardSkeleton />
              <ProductCardSkeleton />
            </div>
          ) : games.length === 0 ? (
            <div className="bento-card p-6 text-sm text-zinc-500">
              Chưa có tựa game nào trong Game Store — thêm ngay tại Admin Game Store.
            </div>
          ) : (
            <div className="space-y-3">
              {featuredGame && (
                <Tilt3DCard maxTilt={4}>
                  <Link
                    to={`/games/${featuredGame.slug}`}
                    onMouseEnter={() => productService.prefetchBySlug(featuredGame.slug)}
                    className="bento-card-hover block overflow-hidden group"
                  >
                    <div className="relative h-44 sm:h-48 w-full overflow-hidden border-b border-zinc-200/80 dark:border-white/[0.06] bg-gradient-to-br from-indigo-950/70 via-zinc-900 to-zinc-950 flex items-center justify-center">
                      {featuredGame.thumbnailUrl ? (
                        <img
                          src={featuredGame.thumbnailUrl}
                          alt={featuredGame.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <Gamepad2 className="h-11 w-11 text-[#D4AF37]/45" />
                      )}

                      <div className="absolute top-3 left-3 flex items-center gap-2">
                        <span className="rounded-md bg-black/70 backdrop-blur-md border border-white/15 px-2.5 py-0.5 text-[11px] font-mono text-zinc-200">
                          {featuredGame.techStack.slice(0, 2).join(' · ') || 'GAME'}
                        </span>
                      </div>

                      <span
                        className={`absolute top-3 right-3 rounded-md px-2.5 py-0.5 text-xs font-mono font-semibold backdrop-blur-md ${
                          featuredGame.price === 0
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                            : 'bg-[#D4AF37] text-[#09090D]'
                        }`}
                      >
                        {featuredGame.price === 0 ? 'Chơi thử 0đ' : formatVND(featuredGame.price)}
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="text-base sm:text-lg font-semibold truncate">
                          {featuredGame.title}
                        </h3>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                          {featuredGame.tagline || featuredGame.description}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 shrink-0 rounded-xl border border-amber-600/35 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-amber-800 dark:text-[#D4AF37]">
                        <Play className="h-3.5 w-3.5" />
                        Chơi thử
                      </span>
                    </div>
                  </Link>
                </Tilt3DCard>
              )}

              {restGames.map((game) => (
                <Link
                  key={game.id}
                  to={`/games/${game.slug}`}
                  onMouseEnter={() => productService.prefetchBySlug(game.slug)}
                  className="bento-card-hover p-3.5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-11 w-16 rounded-lg overflow-hidden border border-zinc-200 dark:border-white/[0.08] bg-zinc-900 flex items-center justify-center shrink-0">
                      {game.thumbnailUrl ? (
                        <img
                          src={game.thumbnailUrl}
                          alt={game.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Gamepad2 className="h-5 w-5 text-violet-400/60" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono text-zinc-500">
                          {game.techStack[0] || 'Indie'}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-mono font-medium ${
                            game.price === 0
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                              : 'bg-amber-500/15 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#D4AF37]'
                          }`}
                        >
                          {game.price === 0 ? '0đ' : formatVND(game.price)}
                        </span>
                      </div>
                      <h3 className="font-semibold text-sm sm:text-base truncate mt-0.5">{game.title}</h3>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 shrink-0 inline-flex items-center gap-1 font-medium">
                    Chơi ngay
                    <Play className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. EDITORIAL TECH BLOG SHOWCASE (5 POSTS: 1 LARGE + 2x2 GRID) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-700 dark:text-[#D4AF37]">
              Editorial Journal · Kiến thức thực chiến
            </p>
            <h2 className="font-serif text-2xl sm:text-[1.7rem] font-semibold flex items-center gap-2">
              <Cpu className="h-5 w-5 text-amber-700 dark:text-[#D4AF37]" />
              Tech Blog Chuyên Sâu
            </h2>
          </div>
          <Link
            to="/blog"
            className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-[#D4AF37] transition-colors"
          >
            Đọc tất cả bài viết →
          </Link>
        </div>

        {loading && posts.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <PostCardSkeleton />
            <PostCardSkeleton />
            <PostCardSkeleton />
            <PostCardSkeleton />
            <PostCardSkeleton />
          </div>
        ) : posts.length === 0 ? (
          <div className="bento-card p-8 text-center text-sm text-zinc-500">
            Chưa có bài viết nào được xuất bản.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Left Large Featured Post */}
            {featuredPost && (
              <Link
                to={`/blog/${featuredPost.slug}`}
                onMouseEnter={() => postService.prefetchBySlug(featuredPost.slug)}
                className="lg:col-span-5 bento-card-hover overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-44 sm:h-48 w-full overflow-hidden border-b border-zinc-200/80 dark:border-white/[0.06] bg-gradient-to-br from-[#D4AF37]/15 via-zinc-900 to-zinc-950 flex items-center justify-center">
                    {featuredPost.coverImage ? (
                      <img
                        src={featuredPost.coverImage}
                        alt={featuredPost.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <Layers className="h-10 w-10 text-[#D4AF37]/40" />
                    )}
                    <span className="absolute top-3 left-3 rounded-md bg-black/70 backdrop-blur-md border border-[#D4AF37]/35 px-2.5 py-0.5 text-[11px] font-mono uppercase text-[#F3E5AB]">
                      #01 • Tiêu điểm
                    </span>
                  </div>

                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-mono text-zinc-500">
                      <span>{featuredPost.readingTime} phút đọc</span>
                      <span>•</span>
                      <span>{featuredPost.views} lượt xem</span>
                    </div>
                    <h3 className="font-serif text-xl sm:text-2xl font-semibold leading-snug line-clamp-2 group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
                      {featuredPost.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                      {featuredPost.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-4 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {featuredPost.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 text-xs font-mono text-zinc-600 dark:text-zinc-400"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-amber-700 dark:text-[#D4AF37] shrink-0">Đọc tiếp →</span>
                </div>
              </Link>
            )}

            {/* Right 2x2 Grid of 4 Posts (#02 .. #05) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {restPosts.map((post, idx) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  onMouseEnter={() => postService.prefetchBySlug(post.slug)}
                  className="bento-card-hover overflow-hidden flex flex-col justify-between group"
                >
                  <div>
                    {post.coverImage && (
                      <div className="h-28 sm:h-32 w-full overflow-hidden border-b border-zinc-200/80 dark:border-white/[0.06] bg-zinc-900">
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.parentElement!.style.display = 'none';
                          }}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                    )}
                    <div className="p-4 pb-2 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono text-zinc-500">
                        <span className="text-amber-700 dark:text-[#D4AF37] font-medium">
                          #{String(idx + 2).padStart(2, '0')} · {post.readingTime} phút đọc
                        </span>
                        <span>{post.views} lượt xem</span>
                      </div>
                      <h3 className="font-semibold text-base leading-snug line-clamp-2 group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                        {post.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-1.5 flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 text-xs font-mono text-zinc-600 dark:text-zinc-400"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 5. BOTTOM SPLIT: 20 WEB TOOLS NHANH | HẠ TẦNG & ƯU ĐÃI */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Quick Web Tools */}
        <div className="lg:col-span-5 bento-card p-5 sm:p-6 space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400 font-medium">
                100% Client-Side · 0ms Delay
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold">20 Web Tools Nhanh</h2>
            </div>
            <Link to="/tools" className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-[#D4AF37]">
              Xem tất cả →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {QUICK_TOOLS.map((tool) => (
              <Link
                key={tool.slug}
                to={`/tools/${tool.slug}`}
                className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0B11] p-3.5 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors flex items-center gap-3"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#14141E]">
                  {tool.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold truncate">{tool.name}</p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-1">{tool.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Partner Deals & Affiliates */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-700 dark:text-[#D4AF37]">
                Partner Deals
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-700 dark:text-[#D4AF37]" />
                Hạ tầng &amp; Ưu đãi Khuyên dùng
              </h2>
            </div>
            <Link
              to="/deals"
              className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 hover:text-amber-700 dark:hover:text-[#D4AF37] inline-flex items-center gap-1"
            >
              Xem tất cả
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {loading && affiliates.length === 0 ? (
              <>
                <AffiliateBannerSkeleton />
                <AffiliateBannerSkeleton />
                <AffiliateBannerSkeleton />
              </>
            ) : affiliates.length === 0 ? (
              <div className="bento-card p-6 text-xs text-zinc-500 md:col-span-2">
                Chưa có ưu đãi nào được kích hoạt.
              </div>
            ) : (
              affiliates.map((aff) => (
                <AffiliateBanner
                  key={aff.id}
                  code={aff.code}
                  name={aff.name}
                  description={aff.description}
                  category={aff.category}
                />
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
