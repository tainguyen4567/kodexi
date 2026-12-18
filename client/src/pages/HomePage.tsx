import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Braces,
  Calculator,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  Flame,
  Gamepad2,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Play,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from 'lucide-react';
import { HomeFeedbackItem, homeService } from '../services/homeService';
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
    desc: 'SVG & PNG 4K',
    slug: 'tao-ma-qr-gan-logo',
    icon: <QrCode className="h-4 w-4 text-amber-700 dark:text-[#D4AF37]" />,
  },
  {
    name: 'Nén ảnh WebP',
    desc: 'Browser Engine',
    slug: 'nen-anh-webp',
    icon: <ImageIcon className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />,
  },
  {
    name: 'JWT Debugger',
    desc: '100% RAM',
    slug: 'base64-jwt-sha256-uuid',
    icon: <KeyRound className="h-4 w-4 text-amber-700 dark:text-[#D4AF37]" />,
  },
  {
    name: 'Lương Gross-Net',
    desc: 'Chuẩn 2026',
    slug: 'tinh-luong-gross-net',
    icon: <Calculator className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />,
  },
  {
    name: 'JSON / SQL Format',
    desc: 'Validate Code',
    slug: 'format-json-sql',
    icon: <Braces className="h-4 w-4 text-amber-700 dark:text-[#D4AF37]" />,
  },
  {
    name: 'AES / Mật khẩu',
    desc: 'Web Crypto',
    slug: 'tao-kiem-tra-mat-khau',
    icon: <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />,
  },
];

type HeroTab = 'stack' | 'vietqr' | 'webgl';

export const HomePage: React.FC = () => {
  const initial = homeService.getCached();
  const [products, setProducts] = useState<Product[]>(initial?.products ?? []);
  const [games, setGames] = useState<Product[]>(initial?.games ?? []);
  const [posts, setPosts] = useState<Post[]>(initial?.posts ?? []);
  const [affiliates, setAffiliates] = useState<AffiliateLink[]>(initial?.affiliates ?? []);
  const [recentFeedbacks, setRecentFeedbacks] = useState<HomeFeedbackItem[]>(
    initial?.recentFeedbacks ?? []
  );
  const [heroTab, setHeroTab] = useState<HeroTab>('stack');
  const [loading, setLoading] = useState(!initial);

  useEffect(() => {
    homeService
      .getHome((fresh) => {
        setProducts(fresh.products);
        setGames(fresh.games || []);
        setPosts(fresh.posts);
        setAffiliates(fresh.affiliates);
        setRecentFeedbacks(fresh.recentFeedbacks || []);
      })
      .then((data) => {
        setProducts(data.products);
        setGames(data.games || []);
        setPosts(data.posts);
        setAffiliates(data.affiliates);
        setRecentFeedbacks(data.recentFeedbacks || []);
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
  const restProducts = products.slice(1, 3);
  const featuredGame = games[0];
  const restGames = games.slice(1, 3);
  const featuredPost = posts[0];
  const restPosts = posts.slice(1, 5);

  return (
    <div className="space-y-12 w-full">
      <SeoHead
        title="Kodexi — Source Code thực chiến, Game Store, 20 Dev Tools miễn phí & Tech Blog"
        description="Nền tảng cung cấp Source Code TypeScript/React/Node.js, Game chơi thử & bản quyền, 20 công cụ online miễn phí 100% Client-Side và bài viết kỹ thuật lập trình."
        path="/"
      />

      {/* 1. EDITORIAL 3D HERO SECTION */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-1 pb-2">
        {/* Left 6 cols: Editorial Copy */}
        <div className="lg:col-span-6 space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-medium text-amber-800 dark:text-[#F3E5AB]">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Nền tảng Source Code, Game Studio, Dev Tools &amp; Tech Blog
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[3.1rem] font-semibold tracking-tight leading-[1.1]">
            Xây dựng sản phẩm
            <br />
            nhanh hơn với <span className="italic gold-gradient-text">Kodexi</span>
          </h1>

          <p className="text-zinc-600 dark:text-zinc-400 max-w-prose text-sm sm:text-base leading-relaxed">
            Hệ sinh thái tinh gọn dành cho lập trình viên Việt Nam: kho Source Code chuẩn
            production, Game Studio chơi thử trực tiếp, 20 công cụ Web Tools chạy 100%
            Client-Side bảo mật tuyệt đối và chuyên trang Tech Blog chuyên sâu.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              to="/store"
              className="gold-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
            >
              Khám phá Source Code
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-300 dark:border-white/[0.12] bg-white dark:bg-[#111118]/80 px-5 py-3 text-sm font-medium text-zinc-800 dark:text-zinc-100 hover:border-amber-600/45 dark:hover:border-[#D4AF37]/40 shadow-sm transition-colors"
            >
              <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              Dùng Web Tools miễn phí
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-8 pt-4 border-t border-zinc-200 dark:border-white/[0.08]">
            <div>
              <p className="font-mono text-xl sm:text-2xl font-semibold text-amber-700 dark:text-[#D4AF37] tabular-nums">
                20+
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Công cụ Client-Side 0đ</p>
            </div>
            <div>
              <p className="font-mono text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-[#F5F2EA] tabular-nums">
                100%
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Xử lý tại trình duyệt</p>
            </div>
            <div>
              <p className="font-mono text-xl sm:text-2xl font-semibold gold-gradient-text">
                VietQR
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Giao mã nguồn tự động</p>
            </div>
          </div>
        </div>

        {/* Right 6 cols: 3D Interactive Floating Showcase Stack */}
        <div className="lg:col-span-6 py-4" style={{ perspective: '1200px' }}>
          <Tilt3DCard maxTilt={5}>
            <div className="relative">
              {/* Back Glass Layer */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute inset-0 translate-x-3 translate-y-3 rounded-2xl border border-amber-600/20 dark:border-[#D4AF37]/20 bg-white/40 dark:bg-[#12121A]/55 backdrop-blur-md p-4"
              >
                <div className="flex items-center justify-between border-b border-zinc-200/70 dark:border-white/[0.06] pb-2 text-[11px] font-mono text-zinc-500">
                  <span>kodexi.config.ts</span>
                  <span className="text-emerald-600 dark:text-emerald-400">TypeScript · Strict</span>
                </div>
              </div>

              {/* Front 3D Glass Card */}
              <div className="relative bento-card p-5 sm:p-6 space-y-4 border-amber-600/25 dark:border-[#D4AF37]/30 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.65)]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-200/80 dark:border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D4AF37]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                    <span className="h-2.5 w-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                    <div className="ml-2 flex items-center gap-1 rounded-full border border-zinc-200 dark:border-white/[0.1] bg-zinc-100/80 dark:bg-[#0B0B11] p-0.5">
                      {(
                        [
                          { id: 'stack', label: 'Stack.ts' },
                          { id: 'vietqr', label: 'VietQR' },
                          { id: 'webgl', label: 'WebGL' },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setHeroTab(t.id)}
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] transition-colors ${
                            heroTab === t.id
                              ? 'bg-zinc-900 text-white dark:bg-[#D4AF37] dark:text-[#09090D] font-semibold'
                              : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    Client-Side Verified
                  </span>
                </div>

                {heroTab === 'stack' && (
                  <pre className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-950/95 p-4 text-xs font-mono leading-relaxed overflow-x-auto text-zinc-300">
                    <code>
                      <span className="text-zinc-500">// Khởi tạo hệ sinh thái Kodexi</span>
                      {'\n'}
                      <span className="text-amber-400">export const</span>{' '}
                      <span className="text-[#F3E5AB]">kodexiStack</span> = {'{\n'}
                      {'  '}store: <span className="text-emerald-400">'Source Code + VietQR'</span>,{'\n'}
                      {'  '}tools: <span className="text-amber-300">20</span>{' '}
                      <span className="text-zinc-500">// 0ms server latency</span>,{'\n'}
                      {'  '}privacy: <span className="text-emerald-400">'100% Browser-Only'</span>
                      {'\n}'};
                    </code>
                  </pre>
                )}

                {heroTab === 'vietqr' && (
                  <pre className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-950/95 p-4 text-xs font-mono leading-relaxed overflow-x-auto text-zinc-300">
                    <code>
                      <span className="text-zinc-500">// Đối soát VietQR nhanh chóng &amp; minh bạch</span>
                      {'\n'}
                      <span className="text-amber-400">await</span>{' '}
                      <span className="text-[#F3E5AB]">verifyVietQRPayment</span>(orderCode);
                      {'\n'}
                      <span className="text-amber-400">await</span>{' '}
                      <span className="text-emerald-400">unlockMemberLibrary</span>(user.email);
                      {'\n'}
                      <span className="text-emerald-400">// =&gt; 200 OK · Mở khóa tải trọn đời</span>
                    </code>
                  </pre>
                )}

                {heroTab === 'webgl' && (
                  <pre className="rounded-xl border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-950/95 p-4 text-xs font-mono leading-relaxed overflow-x-auto text-zinc-300">
                    <code>
                      <span className="text-zinc-500">// Game Studio · WebGL &amp; Android APK</span>
                      {'\n'}
                      <span className="text-amber-400">const</span>{' '}
                      <span className="text-[#F3E5AB]">arena</span> ={' '}
                      <span className="text-emerald-400">launchBrowserPreview</span>({'{\n'}
                      {'  '}fpsTarget: <span className="text-amber-300">60</span>, trial:{' '}
                      <span className="text-emerald-400">'Instant WebGL'</span>
                      {'\n}'});
                    </code>
                  </pre>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/tools/tao-ma-qr-gan-logo"
                    className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0B11] p-3 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors flex items-center gap-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#B68F1B] text-[#09090D]">
                      <QrCode className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold truncate">QR gắn Logo</p>
                      <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400">Miễn phí 0đ</p>
                    </div>
                  </Link>

                  <Link
                    to={featuredProduct ? `/store/${featuredProduct.slug}` : '/games'}
                    className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0B11] p-3 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors flex items-center gap-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 text-amber-700 dark:text-[#D4AF37]">
                      <Code2 className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold truncate">
                        {featuredProduct ? featuredProduct.title : 'Game Studio'}
                      </p>
                      <p className="text-xs font-mono text-amber-700 dark:text-[#D4AF37]">
                        {featuredProduct ? formatVND(featuredProduct.price) : 'Chơi thử & Bán'}
                      </p>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </Tilt3DCard>
        </div>
      </section>

      {/* 2. HORIZONTAL TOP TRENDING + SVG CURVE CHART */}
      <section className="bento-card p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-zinc-200/80 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-600/35 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/15 px-2.5 py-1 text-[11px] font-mono uppercase tracking-wider text-amber-800 dark:text-[#F3E5AB]">
              <Flame className="h-3.5 w-3.5" />
              Top Xu Hướng
            </span>
            <h2 className="font-serif text-lg sm:text-xl font-semibold">
              Nổi bật trên toàn hệ sinh thái
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono text-zinc-500">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              DỮ LIỆU THỜI GIAN THỰC
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
          {/* Left 6 cols: Trend Curve */}
          <div className="xl:col-span-6 rounded-xl border border-zinc-200 dark:border-white/[0.07] bg-zinc-50/80 dark:bg-[#0B0B11] p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  Tổng lượt tải &amp; lượt đọc hiển thị
                </p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span className="font-serif text-2xl sm:text-3xl font-bold tabular-nums">
                    {totalInteractions.toLocaleString('vi-VN')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-700 dark:text-emerald-400">
                    <TrendingUp className="h-3.5 w-3.5" />
                    Hoạt động
                  </span>
                </div>
              </div>
              <span className="rounded-lg border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-2.5 py-1 text-xs font-mono text-amber-800 dark:text-[#D4AF37]">
                {products.length + games.length} SP · {posts.length} Bài
              </span>
            </div>

            <svg viewBox="0 0 560 140" className="w-full h-auto overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="kodexiChartFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <line
                x1="28"
                y1="18"
                x2="544"
                y2="18"
                stroke="currentColor"
                className="text-zinc-300 dark:text-zinc-800"
                strokeDasharray="4 4"
              />
              <line
                x1="28"
                y1="62"
                x2="544"
                y2="62"
                stroke="currentColor"
                className="text-zinc-300 dark:text-zinc-800"
                strokeDasharray="4 4"
              />
              <line
                x1="28"
                y1="106"
                x2="544"
                y2="106"
                stroke="currentColor"
                className="text-zinc-300 dark:text-zinc-800"
              />
              <path
                d="M 48 92 L 128 82 L 208 72 L 288 74 L 368 50 L 448 32 L 528 24 L 528 106 L 48 106 Z"
                fill="url(#kodexiChartFill)"
              />
              <polyline
                fill="none"
                stroke="#D4AF37"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points="48,92 128,82 208,72 288,74 368,50 448,32 528,24"
              />
              {[
                [48, 92],
                [128, 82],
                [208, 72],
                [288, 74],
                [368, 50],
                [448, 32],
              ].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="#D4AF37" />
              ))}
              <circle cx="528" cy="24" r="9" fill="#D4AF37" fillOpacity="0.22" />
              <circle cx="528" cy="24" r="4.5" fill="#F3E5AB" stroke="#D4AF37" strokeWidth="2" />
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((day, idx) => (
                <text
                  key={day}
                  x={48 + idx * 80}
                  y="128"
                  textAnchor="middle"
                  fill="currentColor"
                  className={`font-mono text-[11px] ${
                    idx === 6 ? 'text-amber-700 dark:text-[#D4AF37]' : 'text-zinc-500'
                  }`}
                >
                  {day}
                </text>
              ))}
            </svg>
          </div>

          {/* Right 6 cols: Ranked Top 4 */}
          <div className="xl:col-span-6 space-y-2.5">
            {loading && topTrending.length === 0 ? (
              <ProductCardSkeleton />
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
                    className="group block rounded-xl border border-zinc-200 dark:border-white/[0.06] bg-zinc-50/70 dark:bg-[#0B0B11] px-4 py-3 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`shrink-0 h-8 w-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold ${
                            idx === 0
                              ? 'bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#B68F1B] text-[#09090D]'
                              : 'border border-zinc-200 dark:border-white/[0.1] bg-white dark:bg-white/[0.04] text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          #{String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="font-semibold text-sm truncate group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
                          {item.title}
                        </span>
                        <span className="hidden sm:inline text-[11px] font-mono text-zinc-500 shrink-0">
                          · {item.kind}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0 font-mono text-xs tabular-nums">
                        <span className="text-zinc-500">{item.metricLabel}</span>
                        <span className="text-amber-700 dark:text-[#D4AF37] font-semibold">
                          {item.badge}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2.5 h-1.5 w-full rounded-full bg-zinc-200 dark:bg-white/[0.06] overflow-hidden">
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

      {/* 3. HORIZONTAL DUAL-SHOWCASE SPLIT: SOURCE CODE (LEFT) & GAME STORE (RIGHT) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-stretch">
        {/* Left 6 cols: Featured Source Code */}
        <div className="xl:col-span-6 flex flex-col gap-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-700 dark:text-[#D4AF37]">
                Digital Store
              </p>
              <h2 className="font-serif text-2xl sm:text-[1.75rem] font-semibold">
                Source Code Nổi Bật
              </h2>
            </div>
            <Link
              to="/store"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-amber-700 dark:text-[#F3E5AB] hover:underline shrink-0"
            >
              <span>Tất cả</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading && products.length === 0 ? (
            <div className="space-y-3">
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          ) : products.length === 0 ? (
            <div className="bento-card p-6 text-sm text-zinc-500">
              Chưa có Source Code nào được xuất bản.
            </div>
          ) : (
            <div className="flex flex-col gap-3 flex-1">
              {/* Flagship Horizontal Split Card: Image Left (5 cols) | Content Right (7 cols) */}
              {featuredProduct && (
                <Tilt3DCard maxTilt={4}>
                  <Link
                    to={`/store/${featuredProduct.slug}`}
                    onMouseEnter={() => productService.prefetchBySlug(featuredProduct.slug)}
                    className="bento-card-hover group overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
                  >
                    <div className="sm:col-span-5 relative h-44 sm:h-auto min-h-[176px] overflow-hidden border-b sm:border-b-0 sm:border-r border-zinc-200/80 dark:border-white/[0.08] bg-gradient-to-br from-amber-950/35 via-zinc-900 to-zinc-950 flex items-center justify-center">
                      {featuredProduct.thumbnailUrl ? (
                        <img
                          src={featuredProduct.thumbnailUrl}
                          alt={featuredProduct.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <Code2 className="h-10 w-10 text-[#D4AF37]/50" />
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="rounded bg-black/80 border border-white/15 px-2 py-0.5 text-[10px] font-mono uppercase text-[#F3E5AB]">
                          FLAGSHIP
                        </span>
                        <span className="rounded bg-black/70 px-2 py-0.5 text-[10px] font-mono text-zinc-200">
                          v{featuredProduct.version}
                        </span>
                      </div>
                    </div>

                    <div className="sm:col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                            {featuredProduct.techStack.slice(0, 3).join(' · ') || 'Source Code'}
                          </span>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-mono font-semibold tabular-nums ${
                              featuredProduct.price === 0
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-600/30'
                                : 'bg-[#D4AF37] text-[#09090D]'
                            }`}
                          >
                            {featuredProduct.price === 0 ? '0đ' : formatVND(featuredProduct.price)}
                          </span>
                        </div>
                        <h3 className="font-serif text-lg sm:text-xl font-semibold text-zinc-900 dark:text-[#F5F2EA] line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
                          {featuredProduct.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                          {featuredProduct.tagline || featuredProduct.description}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-between gap-2 text-xs">
                        <span className="text-zinc-500 dark:text-zinc-400">
                          Cập nhật trọn đời
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-[#F3E5AB]">
                          Xem chi tiết
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Tilt3DCard>
              )}

              {/* Compact Horizontal Source Code Rows */}
              {restProducts.map((p) => (
                <Link
                  key={p.id}
                  to={`/store/${p.slug}`}
                  onMouseEnter={() => productService.prefetchBySlug(p.slug)}
                  className="bento-card-hover p-3.5 sm:p-4 flex items-center justify-between gap-3.5"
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
                        className="h-12 w-16 rounded-lg object-cover border border-zinc-200 dark:border-white/[0.1] shrink-0"
                      />
                    ) : (
                      <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-amber-600/25 dark:border-[#D4AF37]/25 bg-amber-500/10 dark:bg-[#D4AF37]/10">
                        <Code2 className="h-4 w-4 text-amber-700 dark:text-[#D4AF37]" />
                      </div>
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-[11px] font-mono">
                        <span className="text-zinc-500 truncate">
                          v{p.version} · {p.techStack[0] || 'Source'}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-semibold tabular-nums ${
                            p.price === 0
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                              : 'bg-amber-500/15 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#F3E5AB]'
                          }`}
                        >
                          {p.price === 0 ? '0đ' : formatVND(p.price)}
                        </span>
                      </div>
                      <h3 className="font-semibold text-sm sm:text-base text-zinc-900 dark:text-[#F5F2EA] truncate">
                        {p.title}
                      </h3>
                    </div>
                  </div>

                  <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-[#0B0B11] px-3 py-1.5 text-xs font-medium text-amber-700 dark:text-[#F3E5AB]">
                    <span>{p.price === 0 ? 'Nhận mã' : 'Chi tiết'}</span>
                    {p.price === 0 ? (
                      <Download className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5" />
                    )}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Right 6 cols: Featured Game Store */}
        <div className="xl:col-span-6 flex flex-col gap-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-700 dark:text-[#D4AF37]">
                Game Atelier
              </p>
              <h2 className="font-serif text-2xl sm:text-[1.75rem] font-semibold">
                Game Store Nổi Bật
              </h2>
            </div>
            <Link
              to="/games"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-amber-700 dark:text-[#F3E5AB] hover:underline shrink-0"
            >
              <span>Tất cả Game</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading && games.length === 0 ? (
            <div className="space-y-3">
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          ) : games.length === 0 ? (
            <div className="bento-card p-6 text-sm text-zinc-500">
              Chưa có tựa game nào trong Game Store — thêm ngay tại Admin Game Store.
            </div>
          ) : (
            <div className="flex flex-col gap-3 flex-1">
              {/* Flagship Horizontal Game Split Card */}
              {featuredGame && (
                <Tilt3DCard maxTilt={4}>
                  <Link
                    to={`/games/${featuredGame.slug}`}
                    onMouseEnter={() => productService.prefetchBySlug(featuredGame.slug)}
                    className="bento-card-hover group overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch"
                  >
                    <div className="sm:col-span-5 relative h-44 sm:h-auto min-h-[176px] overflow-hidden border-b sm:border-b-0 sm:border-r border-zinc-200/80 dark:border-white/[0.08] bg-gradient-to-br from-indigo-950/70 via-zinc-900 to-zinc-950 flex items-center justify-center">
                      {featuredGame.thumbnailUrl ? (
                        <img
                          src={featuredGame.thumbnailUrl}
                          alt={featuredGame.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <Gamepad2 className="h-10 w-10 text-[#D4AF37]/50" />
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                      <span className="absolute top-3 left-3 rounded bg-black/80 border border-white/15 px-2 py-0.5 text-[10px] font-mono text-zinc-200">
                        {featuredGame.techStack.slice(0, 2).join(' · ') || 'WebGL · Unity'}
                      </span>
                    </div>

                    <div className="sm:col-span-7 p-4 sm:p-5 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                            {featuredGame.previewUrl ? 'WebGL / HTML5 · 60fps' : `v${featuredGame.version} · Game`}
                          </span>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-mono font-semibold tabular-nums ${
                              featuredGame.price === 0
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-600/30'
                                : 'bg-[#D4AF37] text-[#09090D]'
                            }`}
                          >
                            {featuredGame.price === 0 ? '0đ' : formatVND(featuredGame.price)}
                          </span>
                        </div>
                        <h3 className="font-serif text-lg sm:text-xl font-semibold text-zinc-900 dark:text-[#F5F2EA] line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
                          {featuredGame.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                          {featuredGame.tagline || featuredGame.description}
                        </p>
                      </div>

                      <div className="pt-2.5 border-t border-zinc-200/80 dark:border-white/[0.08] flex items-center justify-between gap-2 text-xs">
                        <span className="text-zinc-500 dark:text-zinc-400">
                          {featuredGame.previewUrl ? 'Chơi thử WebGL ngay' : 'Tải bản Demo / Full'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 dark:bg-[#D4AF37]/15 px-3 py-1 font-semibold text-amber-800 dark:text-[#F3E5AB]">
                          <span>Chơi thử</span>
                          <Play className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Tilt3DCard>
              )}

              {/* Compact Horizontal Game Rows */}
              {restGames.map((game) => (
                <Link
                  key={game.id}
                  to={`/games/${game.slug}`}
                  onMouseEnter={() => productService.prefetchBySlug(game.slug)}
                  className="bento-card-hover p-3.5 sm:p-4 flex items-center justify-between gap-3.5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="h-12 w-16 rounded-lg overflow-hidden border border-zinc-200 dark:border-white/[0.1] bg-zinc-900 flex items-center justify-center shrink-0">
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
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 text-[11px] font-mono">
                        <span className="text-zinc-500 truncate">
                          {game.techStack.slice(0, 2).join(' · ') || 'Indie Game'}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-semibold tabular-nums ${
                            game.price === 0
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                              : 'bg-amber-500/15 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#F3E5AB]'
                          }`}
                        >
                          {game.price === 0 ? '0đ' : formatVND(game.price)}
                        </span>
                      </div>
                      <h3 className="font-semibold text-sm sm:text-base text-zinc-900 dark:text-[#F5F2EA] truncate">
                        {game.title}
                      </h3>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 inline-flex items-center gap-1 text-xs font-semibold ${
                      game.price === 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-amber-700 dark:text-[#F3E5AB]'
                    }`}
                  >
                    <span>{game.price === 0 ? 'Chơi ngay' : 'Demo'}</span>
                    <Play className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. TECH BLOG ASYMMETRIC EDITORIAL SPREAD (1 COMPACT LEAD LEFT + 4 HORIZONTAL ROWS RIGHT) */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-zinc-200/80 dark:border-white/[0.08] pb-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-700 dark:text-[#D4AF37]">
              Editorial Journal · {posts.length} Bài viết mới nhất
            </p>
            <h2 className="font-serif text-2xl sm:text-[1.75rem] font-semibold flex items-center gap-2 mt-1">
              <Cpu className="h-5 w-5 text-amber-700 dark:text-[#D4AF37]" />
              Tech Blog Chuyên Sâu
            </h2>
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-amber-700 dark:text-[#F3E5AB] hover:underline shrink-0"
          >
            <span>Đọc toàn bộ bài viết</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading && posts.length === 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5">
              <PostCardSkeleton />
            </div>
            <div className="lg:col-span-7 space-y-3">
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </div>
          </div>
        ) : posts.length === 0 ? (
          <div className="bento-card p-8 text-center text-sm text-zinc-500">
            Chưa có bài viết nào được xuất bản.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Blog 01: Left 5 cols Compact Featured Lead Article */}
            {featuredPost && (
              <Link
                to={`/blog/${featuredPost.slug}`}
                onMouseEnter={() => postService.prefetchBySlug(featuredPost.slug)}
                className="lg:col-span-5 bento-card-hover overflow-hidden flex flex-col justify-between h-full group"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden border-b border-zinc-200/80 dark:border-white/[0.08] bg-gradient-to-br from-[#D4AF37]/15 via-zinc-900 to-zinc-950 flex items-center justify-center">
                    {featuredPost.coverImage ? (
                      <img
                        src={featuredPost.coverImage}
                        alt={featuredPost.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <Layers className="h-10 w-10 text-[#D4AF37]/40" />
                    )}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <span className="absolute top-3 left-3 rounded-md bg-black/80 backdrop-blur-md border border-[#D4AF37]/35 px-2.5 py-0.5 text-[11px] font-mono uppercase text-[#F3E5AB]">
                      01 · TIÊU ĐIỂM
                    </span>
                  </div>

                  <div className="p-5 sm:p-6 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-zinc-500 tabular-nums">
                      <span>{featuredPost.readingTime} phút đọc</span>
                      <span>{featuredPost.views.toLocaleString('vi-VN')} lượt xem</span>
                    </div>
                    <h3 className="font-serif text-xl sm:text-[1.35rem] font-semibold leading-snug line-clamp-2 text-zinc-900 dark:text-[#F5F2EA] group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
                      {featuredPost.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                      {featuredPost.excerpt}
                    </p>
                  </div>
                </div>

                <div className="px-5 sm:px-6 pb-5 pt-3 border-t border-zinc-200/70 dark:border-white/[0.07] flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-amber-700 dark:text-[#D4AF37] truncate">
                    {featuredPost.tags
                      .slice(0, 2)
                      .map((t) => `#${t}`)
                      .join(' · ') || '#kodexi'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-[#F3E5AB] shrink-0">
                    Đọc tiếp
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            )}

            {/* Blogs 02-05: Right 7 cols — 4 Compact Horizontal Editorial Rows with Left Bounded Thumbnails */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-3">
              {restPosts.map((post, idx) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  onMouseEnter={() => postService.prefetchBySlug(post.slug)}
                  className="bento-card-hover p-3.5 sm:p-4 flex items-center gap-4 group"
                >
                  <div className="relative w-24 h-16 sm:w-28 sm:h-20 rounded-xl overflow-hidden shrink-0 border border-zinc-200/80 dark:border-white/[0.08] bg-zinc-900 flex items-center justify-center">
                    {post.coverImage ? (
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <Layers className="h-6 w-6 text-[#D4AF37]/40" />
                    )}
                  </div>

                  <div className="flex flex-col gap-1 min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono text-zinc-500 tabular-nums">
                      <span className="text-amber-700 dark:text-[#D4AF37] font-semibold">
                        {String(idx + 2).padStart(2, '0')} · {post.readingTime} phút đọc
                      </span>
                      <span>{post.views.toLocaleString('vi-VN')} lượt xem</span>
                    </div>
                    <h3 className="font-serif text-sm sm:text-base font-semibold leading-snug text-zinc-900 dark:text-[#F5F2EA] line-clamp-1 group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
                      {post.title}
                    </h3>
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-1">
                        {post.excerpt}
                      </p>
                      {post.tags[0] && (
                        <span className="hidden sm:inline font-mono text-[11px] text-amber-700 dark:text-[#D4AF37] shrink-0">
                          #{post.tags[0]}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 5. HORIZONTAL BOTTOM BAND: 20 WEB TOOLS (5 COLS) & INFRASTRUCTURE DEALS (7 COLS) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-stretch">
        {/* Left 5 cols: 6 Quick Web Tools */}
        <div className="xl:col-span-5 bento-card p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400 font-medium">
                100% Client-Side · 0đ
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold mt-0.5">
                20 Web Tools Nhanh
              </h2>
            </div>
            <Link
              to="/tools"
              className="text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-400 hover:underline shrink-0"
            >
              Mở tất cả →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {QUICK_TOOLS.map((tool) => (
              <Link
                key={tool.slug}
                to={`/tools/${tool.slug}`}
                className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#0B0B11] p-3 hover:border-emerald-600/45 dark:hover:border-emerald-500/45 transition-colors flex items-center gap-2.5"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-white dark:bg-[#14141E]">
                  {tool.icon}
                </div>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold truncate">{tool.name}</p>
                  <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 truncate">
                    {tool.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Right 7 cols: Partner Deals */}
        <div className="xl:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-700 dark:text-[#D4AF37]">
                Partner Deals
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold flex items-center gap-2 mt-0.5">
                <Sparkles className="h-5 w-5 text-amber-700 dark:text-[#D4AF37]" />
                Hạ tầng &amp; Ưu đãi Khuyên dùng
              </h2>
            </div>
            <Link
              to="/deals"
              className="text-xs sm:text-sm font-medium text-amber-700 dark:text-[#F3E5AB] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              <span>Xem tất cả</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch flex-1">
            {loading && affiliates.length === 0 ? (
              <>
                <AffiliateBannerSkeleton />
                <AffiliateBannerSkeleton />
              </>
            ) : affiliates.length === 0 ? (
              <div className="bento-card p-6 text-xs text-zinc-500 md:col-span-2">
                Chưa có ưu đãi nào được kích hoạt.
              </div>
            ) : (
              affiliates.slice(0, 2).map((aff) => (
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

      {/* 6. COMMUNITY FEEDBACK & DEVELOPER SOCIAL PROOF */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-zinc-200/80 dark:border-white/[0.08] pb-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-amber-700 dark:text-[#D4AF37]">
              CỘNG ĐỒNG DEVELOPER KODEXI
            </p>
            <h2 className="font-serif text-2xl sm:text-[1.75rem] font-semibold mt-1">
              Đánh giá từ Cộng đồng Kodexi
            </h2>
          </div>
          <Link
            to="/store"
            className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-amber-700 dark:text-[#F3E5AB] hover:underline shrink-0"
          >
            <span>Khám phá &amp; gửi đánh giá</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentFeedbacks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {recentFeedbacks.map((fb) => {
              const authorName = fb.user.name || 'Thành viên Kodexi';
              const authorHandle = fb.user.handle ? `@${fb.user.handle}` : `@user-${fb.user.id.slice(0, 6)}`;
              const profilePath = fb.user.handle ? `/u/${fb.user.handle}` : `/u/${fb.user.id}`;
              const targetPath = fb.product
                ? fb.product.category === 'GAME'
                  ? `/games/${fb.product.slug}`
                  : `/store/${fb.product.slug}`
                : fb.post
                  ? `/blog/${fb.post.slug}`
                  : '/store';
              const targetTitle = fb.product?.title || fb.post?.title || 'Kodexi Ecosystem';
              const initials =
                authorName
                  .split(/\s+/)
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((p) => p[0]?.toUpperCase())
                  .join('') || 'KX';

              return (
                <div
                  key={fb.id}
                  className="bento-card-hover p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-[#D4AF37]">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3.5 w-3.5 ${
                              star <= fb.rating
                                ? 'fill-amber-500 text-amber-500 dark:fill-[#D4AF37] dark:text-[#D4AF37]'
                                : 'text-zinc-300 dark:text-zinc-700'
                            }`}
                          />
                        ))}
                      </span>
                      <Link
                        to={targetPath}
                        className="text-emerald-700 dark:text-emerald-400 hover:underline truncate max-w-[160px]"
                      >
                        {targetTitle}
                      </Link>
                    </div>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed line-clamp-3">
                      &ldquo;{fb.comment}&rdquo;
                    </p>
                  </div>

                  <Link
                    to={profilePath}
                    className="flex items-center gap-3 pt-3 border-t border-zinc-200/70 dark:border-white/[0.07] group"
                  >
                    <div className="h-9 w-9 rounded-full overflow-hidden border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/15 flex items-center justify-center text-xs font-bold text-amber-800 dark:text-[#F3E5AB] shrink-0">
                      {fb.user.avatarUrl ? (
                        <img src={fb.user.avatarUrl} alt={authorName} className="h-full w-full object-cover" />
                      ) : (
                        initials
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-zinc-900 dark:text-[#F5F2EA] group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] truncate">
                        {authorName}
                      </p>
                      <p className="text-xs font-mono text-amber-700 dark:text-[#D4AF37] truncate">
                        {authorHandle}
                      </p>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bento-card p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                Chưa có đánh giá nào được hiển thị trên trang chủ
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Các nhận xét 5★ mới nhất từ Source Code, Game Store và Tech Blog sẽ tự động xuất hiện tại đây.
              </p>
            </div>
            <Link
              to="/store"
              className="gold-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
            >
              <span>Đánh giá ngay</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
};
