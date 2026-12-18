import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  Gamepad2,
  Mail,
  Play,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { productService } from '../services/productService';
import { subscriberService } from '../services/subscriberService';
import { affiliateService } from '../services/affiliateService';
import { useAuth } from '../context/AuthContext';
import { AffiliateLink, Product } from '../types';
import { formatVND } from '../utils/format';
import { AffiliateBanner } from '../components/blog/AffiliateBanner';
import { SeoHead } from '../components/common/SeoHead';
import { DetailPageSkeleton } from '../components/common/Skeleton';
import { FeedbackSection } from '../components/common/FeedbackSection';

type GameTab = 'story' | 'features' | 'specs';

export const GameDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const cachedGame = slug ? productService.getCachedBySlug(slug) : null;
  const cachedAffiliates = affiliateService.getCachedPublic();
  const cachedGames = productService.getCachedPublic('GAME');

  const [game, setGame] = useState<Product | null>(cachedGame);
  const [relatedGames, setRelatedGames] = useState<Product[]>(
    cachedGames ? cachedGames.filter((g) => g.slug !== slug).slice(0, 3) : []
  );
  const [sponsor, setSponsor] = useState<AffiliateLink | null>(cachedAffiliates?.[0] ?? null);
  const [loading, setLoading] = useState(!cachedGame);

  const [activeTab, setActiveTab] = useState<GameTab>('story');
  const [showPlayFrame, setShowPlayFrame] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [email, setEmail] = useState(user?.email || '');
  const [leadSent, setLeadSent] = useState(false);
  const [buyOpen, setBuyOpen] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [feedbackStats, setFeedbackStats] = useState<{
    averageRating: number;
    totalCount: number;
  }>({ averageRating: 0, totalCount: 0 });

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
  }, [user?.email]);

  useEffect(() => {
    if (!slug) return;
    const preCached = productService.getCachedBySlug(slug);
    setGame(preCached);
    setLoading(!preCached);
    setShowPlayFrame(false);
    setLeadSent(false);
    setActiveTab('story');

    productService
      .getBySlug(slug, setGame)
      .then(setGame)
      .catch(() => setGame(null))
      .finally(() => setLoading(false));

    productService
      .listPublic(
        (list) => setRelatedGames(list.filter((g) => g.slug !== slug).slice(0, 3)),
        'GAME'
      )
      .then((list) => setRelatedGames(list.filter((g) => g.slug !== slug).slice(0, 3)))
      .catch(() => {});

    affiliateService
      .listPublic((list) => setSponsor(list[0] || null))
      .then((list) => setSponsor(list[0] || null))
      .catch(() => {});
  }, [slug]);

  const orderCode = useMemo(() => {
    if (!game) return 'KDXGAME';
    const shortSlug = game.slug.replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase();
    return `KDX${shortSlug || 'GAME'}`;
  }, [game]);

  const bankId = import.meta.env.VITE_DONATE_BANK_ID || 'TPB';
  const accountNo = import.meta.env.VITE_DONATE_ACCOUNT_NO || '32123122004';
  const accountName = import.meta.env.VITE_DONATE_ACCOUNT_NAME || 'NGUYEN TAN TAI';

  const qrUrl = game
    ? `https://img.vietqr.io/image/${bankId}-${encodeURIComponent(
        accountNo
      )}-compact2.png?amount=${game.price}&addInfo=${encodeURIComponent(
        orderCode
      )}&accountName=${encodeURIComponent(accountName)}`
    : '';

  const handleDownload = async (mode: 'demo' | 'full') => {
    if (!game) return;
    setDownloading(true);
    try {
      const res = await productService.trackDownload(game.slug, mode);
      setGame((prev) => (prev ? { ...prev, downloadCount: res.downloadCount } : prev));
      window.open(res.downloadUrl, '_blank', 'noopener,noreferrer');
    } catch {
      const fallback = mode === 'full' ? game.downloadUrl || game.demoUrl : game.demoUrl;
      if (fallback) window.open(fallback, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloading(false);
    }
  };

  const handleLeadMagnet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!game || !email.trim()) return;
    await subscriberService.subscribe(email.trim(), 'LEAD_MAGNET', game.id);
    setLeadSent(true);
  };

  const handleCopyAccount = async () => {
    await navigator.clipboard.writeText(accountNo);
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 1500);
  };

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1600);
  };

  if (loading) return <DetailPageSkeleton maxWidthClass="w-full" />;
  if (!game) return <div className="text-sm text-red-400">Không tìm thấy tựa game này.</div>;

  const isFree = game.price === 0;
  const directFreeDownloadUrl = game.downloadUrl || game.demoUrl;

  return (
    <div className="space-y-8 w-full">
      <SeoHead
        title={game.title}
        description={game.tagline || game.description.slice(0, 155)}
        path={`/games/${game.slug}`}
        image={game.thumbnailUrl || undefined}
      />

      {/* Top Navigation Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <Link
            to="/games"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-white/80 dark:bg-[#111118]/80 px-3 py-1.5 text-zinc-600 dark:text-zinc-300 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại Game Store
          </Link>
          <span className="text-zinc-400">/</span>
          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[240px]">
            {game.slug}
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

      {/* Main 12-Col Game Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Showcase */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          <div className="bento-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="rounded-full border border-zinc-200 dark:border-white/[0.1] bg-zinc-100/80 dark:bg-white/[0.04] px-2.5 py-1 font-mono text-zinc-600 dark:text-zinc-300">
                Version {game.version}
              </span>
              <span
                className={`rounded-full border px-2.5 py-1 font-medium ${
                  isFree
                    ? 'border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'border-violet-500/35 bg-violet-500/10 text-violet-700 dark:text-violet-300'
                }`}
              >
                {isFree ? 'Chơi thử miễn phí' : 'Game Bản Quyền'}
              </span>
              <span className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-300">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500 dark:fill-[#D4AF37] dark:text-[#D4AF37]" />
                <strong className="font-mono">
                  {feedbackStats.totalCount > 0 ? feedbackStats.averageRating.toFixed(1) : '5.0'}
                </strong>
                <span className="text-zinc-500 dark:text-zinc-400">
                  ({feedbackStats.totalCount} đánh giá)
                </span>
              </span>
              <span className="text-zinc-400">•</span>
              <span className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                <Download className="h-3.5 w-3.5" />
                {game.downloadCount.toLocaleString('vi-VN')} lượt tải/chơi
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.15] text-zinc-900 dark:text-[#F5F2EA]">
                {game.title}
              </h1>
              {game.tagline && (
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {game.tagline}
                </p>
              )}
            </div>

            {game.techStack.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {game.techStack.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-[#0B0B11] px-2.5 py-1 text-xs font-mono text-zinc-700 dark:text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Cover or Embedded WebGL/HTML5 Stage */}
            {showPlayFrame && game.previewUrl ? (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Đang chạy bản chơi thử WebGL / HTML5 trực tiếp
                  </span>
                  <div className="flex items-center gap-3">
                    <a
                      href={game.previewUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-zinc-700 dark:text-zinc-200 hover:underline"
                    >
                      Mở toàn màn hình
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setShowPlayFrame(false)}
                      className="font-medium text-red-500 hover:underline"
                    >
                      Đóng khung chơi
                    </button>
                  </div>
                </div>
                <div className="aspect-video w-full overflow-hidden rounded-2xl border border-amber-500/30 bg-black shadow-xl">
                  <iframe
                    src={game.previewUrl}
                    title={game.title}
                    className="h-full w-full"
                    allow="fullscreen; autoplay; gamepad"
                  />
                </div>
              </div>
            ) : (
              <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] bg-gradient-to-br from-violet-950/70 via-[#11111a] to-zinc-950 flex items-center justify-center">
                {game.thumbnailUrl ? (
                  <img
                    src={game.thumbnailUrl}
                    alt={game.title}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Gamepad2 className="h-16 w-16 text-violet-400/40" />
                )}

                {game.previewUrl && (
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-center justify-center">
                    <button
                      type="button"
                      onClick={() => setShowPlayFrame(true)}
                      className="gold-btn inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold shadow-2xl"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      Chơi thử ngay trên Web
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Detail Tabs */}
          <div className="bento-card p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center gap-5 border-b border-zinc-200 dark:border-white/[0.08] text-sm">
              {[
                { id: 'story' as const, label: 'Cốt truyện & Lối chơi', icon: Gamepad2 },
                { id: 'features' as const, label: 'Điểm nổi bật', icon: Sparkles },
                { id: 'specs' as const, label: 'Nền tảng & Đóng gói', icon: Cpu },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-1.5 pb-3 text-xs sm:text-sm font-medium transition-colors ${
                      active
                        ? 'text-amber-700 dark:text-[#F3E5AB]'
                        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                    {active && (
                      <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-amber-600 dark:bg-[#D4AF37]" />
                    )}
                  </button>
                );
              })}
            </div>

            {activeTab === 'story' && (
              <div className="space-y-4">
                <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-line">
                  {game.description}
                </p>
              </div>
            )}

            {activeTab === 'features' && (
              <div className="space-y-3">
                {game.features.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {game.features.map((feat, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-zinc-200/80 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-[#0B0B11]/80 p-3.5 flex items-start gap-2.5"
                      >
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                          {feat}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    Đang cập nhật danh sách tính năng nổi bật cho tựa game này.
                  </p>
                )}
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-[#0B0B11]/80 p-4 space-y-2">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                    Engine &amp; Nền tảng hỗ trợ
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {game.techStack.length > 0 ? (
                      game.techStack.map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-zinc-200 dark:border-white/[0.1] px-2 py-0.5 text-[11px] font-mono text-zinc-600 dark:text-zinc-300"
                        >
                          {t}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-zinc-500">WebGL / PC / Android APK</span>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-[#0B0B11]/80 p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                    Phiên bản phát hành
                  </p>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Version {game.version} · Hỗ trợ tải file đóng gói trực tiếp (.apk / .zip) hoặc trải nghiệm ngay qua trình duyệt.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Community Feedback & Rating */}
          <FeedbackSection
            targetType="PRODUCT"
            targetId={game.id}
            sectionTitle="Đánh giá Game"
            verifiedBadgeLabel="Đã sở hữu game"
            placeholder="Chia sẻ cảm nhận về đồ họa, gameplay hoặc hiệu năng chạy thử..."
            onSummaryChange={setFeedbackStats}
          />
        </div>

        {/* Right Sticky Purchase & Play Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
          <div className="bento-card p-6 space-y-5 border-amber-600/25 dark:border-[#D4AF37]/25">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-amber-700 dark:text-[#D4AF37]">
                {isFree ? 'CHƠI THỬ MIỄN PHÍ' : 'BẢN QUYỀN GAME STORE'}
              </span>
              <span className="rounded-md border border-zinc-200 dark:border-white/[0.1] px-2 py-0.5 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                v{game.version}
              </span>
            </div>

            <div>
              <div className="font-serif text-3xl font-bold text-amber-700 dark:text-[#F3E5AB]">
                {isFree ? 'Miễn phí 0đ' : formatVND(game.price)}
              </div>
              {game.originalPrice && game.originalPrice > game.price && (
                <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                  <span className="line-through">{formatVND(game.originalPrice)}</span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Giảm {Math.round(((game.originalPrice - game.price) / game.originalPrice) * 100)}%
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              {isFree ? (
                directFreeDownloadUrl ? (
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={() => handleDownload('full')}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-3 text-sm font-semibold transition-colors disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    {downloading ? 'Đang mở liên kết...' : 'Tải về chơi miễn phí (0đ)'}
                  </button>
                ) : leadSent ? (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 flex items-center gap-2 text-xs sm:text-sm text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Đã ghi nhận email! Link tải sẽ gửi tới hộp thư của bạn.
                  </div>
                ) : (
                  <form onSubmit={handleLeadMagnet} className="space-y-2.5">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Nhập email để nhận link tải game 0đ..."
                      className="admin-input text-xs sm:text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
                    >
                      <Mail className="h-4 w-4" />
                      Nhận Game 0đ
                    </button>
                  </form>
                )
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setBuyOpen(true)}
                    className="gold-btn w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Mua bản đầy đủ ({formatVND(game.price)})
                  </button>

                  {game.demoUrl && (
                    <button
                      type="button"
                      disabled={downloading}
                      onClick={() => handleDownload('demo')}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 dark:border-white/[0.12] px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:border-emerald-500/40 transition-colors"
                    >
                      <Download className="h-4 w-4 text-emerald-500" />
                      Tải bản Demo chơi thử
                    </button>
                  )}
                </>
              )}

              {game.previewUrl && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShowPlayFrame((prev) => !prev)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-500/35 bg-violet-500/10 px-3 py-2 text-xs font-medium text-violet-700 dark:text-violet-300 hover:bg-violet-500/20 transition-colors"
                  >
                    <Play className="h-3.5 w-3.5" />
                    {showPlayFrame ? 'Ẩn khung chơi' : 'Chơi trên Web'}
                  </button>
                  <a
                    href={game.previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.1] px-3 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors"
                  >
                    Mở tab riêng
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="border-t border-zinc-200 dark:border-white/[0.08] pt-4 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                File APK / ZIP sạch, kiểm tra an toàn
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-600 dark:text-[#D4AF37] shrink-0" />
                Thanh toán VietQR nhanh chóng, hỗ trợ trực tiếp
              </div>
            </div>
          </div>

          {sponsor && (
            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                Hạ tầng &amp; Công cụ khuyên dùng
              </p>
              <AffiliateBanner
                code={sponsor.code}
                name={sponsor.name}
                description={sponsor.description}
                category={sponsor.category}
              />
            </div>
          )}
        </aside>
      </div>

      {/* Related Games */}
      {relatedGames.length > 0 && (
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-500">
                KODEXI GAME STUDIO
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                Game khác trên Store
              </h2>
            </div>
            <Link
              to="/games"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-amber-700 dark:text-[#F3E5AB] hover:underline"
            >
              Xem tất cả
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedGames.map((item) => (
              <Link
                key={item.id}
                to={`/games/${item.slug}`}
                className="bento-card-hover p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-zinc-500">v{item.version}</span>
                    <span
                      className={`font-semibold ${
                        item.price === 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-[#F3E5AB]'
                      }`}
                    >
                      {item.price === 0 ? 'Chơi thử 0đ' : formatVND(item.price)}
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base text-zinc-900 dark:text-[#F5F2EA] line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                    {item.tagline || item.description}
                  </p>
                </div>
                <span className="text-xs font-medium text-amber-700 dark:text-[#F3E5AB]">
                  Khám phá game →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* VietQR Quick Checkout Modal */}
      {buyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bento-card w-full max-w-sm p-6 space-y-4 bg-white dark:bg-[#111118]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-amber-600 dark:text-[#D4AF37]" />
                <h3 className="font-semibold text-sm">Mua Game qua VietQR</h3>
              </div>
              <button
                type="button"
                onClick={() => setBuyOpen(false)}
                className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] p-3 text-xs space-y-1">
              <p className="font-medium truncate">{game.title}</p>
              <p className="text-amber-700 dark:text-[#F3E5AB] font-semibold text-sm">
                {formatVND(game.price)}
              </p>
              <p className="text-zinc-500">
                Nội dung CK: <span className="font-mono text-zinc-700 dark:text-zinc-300">{orderCode}</span>
              </p>
            </div>

            <div className="flex flex-col items-center rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white p-3">
              <img src={qrUrl} alt="VietQR Game Checkout" className="w-52 h-auto rounded" />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-zinc-200 dark:border-white/[0.08] px-3 py-2 text-xs">
              <div>
                <span className="text-zinc-500">{bankId}: </span>
                <span className="font-mono font-medium">{accountNo}</span>
              </div>
              <button
                type="button"
                onClick={handleCopyAccount}
                className="inline-flex items-center gap-1 text-amber-700 dark:text-[#F3E5AB] hover:underline"
              >
                {copiedBank ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedBank ? 'Đã copy' : 'Copy STK'}
              </button>
            </div>

            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Sau khi chuyển khoản, gửi ảnh biên lai + mã <span className="font-mono">{orderCode}</span> về{' '}
              <a href="mailto:tantainguyen5342@gmail.com" className="text-amber-700 dark:text-[#F3E5AB] hover:underline">
                tantainguyen5342@gmail.com
              </a>{' '}
              để nhận bản tải đầy đủ ngay.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
