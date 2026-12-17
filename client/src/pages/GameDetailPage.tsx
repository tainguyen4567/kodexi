import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Gamepad2,
  Mail,
  Play,
  ShoppingBag,
  X,
} from 'lucide-react';
import { productService } from '../services/productService';
import { subscriberService } from '../services/subscriberService';
import { affiliateService } from '../services/affiliateService';
import { AffiliateLink, Product } from '../types';
import { formatVND } from '../utils/format';
import { AffiliateBanner } from '../components/blog/AffiliateBanner';
import { SeoHead } from '../components/common/SeoHead';
import { DetailPageSkeleton } from '../components/common/Skeleton';

export const GameDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const cachedGame = slug ? productService.getCachedBySlug(slug) : null;
  const cachedAffiliates = affiliateService.getCachedPublic();

  const [game, setGame] = useState<Product | null>(cachedGame);
  const [sponsor, setSponsor] = useState<AffiliateLink | null>(cachedAffiliates?.[0] ?? null);
  const [loading, setLoading] = useState(!cachedGame);

  const [showPlayFrame, setShowPlayFrame] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [email, setEmail] = useState('');
  const [leadSent, setLeadSent] = useState(false);

  const [buyOpen, setBuyOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const preCached = productService.getCachedBySlug(slug);
    setGame(preCached);
    setLoading(!preCached);
    setShowPlayFrame(false);

    productService
      .getBySlug(slug, setGame)
      .then(setGame)
      .catch(() => setGame(null))
      .finally(() => setLoading(false));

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
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (loading) return <DetailPageSkeleton maxWidthClass="max-w-5xl" />;
  if (!game) return <div className="text-sm text-red-400">Không tìm thấy tựa game này.</div>;

  const isFree = game.price === 0;
  const directFreeDownloadUrl = game.downloadUrl || game.demoUrl;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <SeoHead
        title={game.title}
        description={game.tagline || game.description.slice(0, 155)}
        path={`/games/${game.slug}`}
        image={game.thumbnailUrl || undefined}
      />

      <Link
        to="/games"
        className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Quay lại Game Store
      </Link>

      <div className="bento-card p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-zinc-500">Version {game.version}</span>
              <span className="text-xs text-zinc-500">•</span>
              <span className="text-xs text-zinc-500 inline-flex items-center gap-1">
                <Download className="h-3.5 w-3.5" />
                {game.downloadCount} lượt tải/chơi
              </span>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-medium border ${
                  isFree
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                }`}
              >
                {isFree ? 'Chơi thử miễn phí' : 'Game Bản Quyền'}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold mt-2">{game.title}</h1>
            {game.tagline && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1.5">{game.tagline}</p>
            )}
          </div>

          <div className="text-right">
            <div className="text-2xl font-bold text-indigo-400">
              {isFree ? 'Miễn phí 0đ' : formatVND(game.price)}
            </div>
            {game.originalPrice && game.originalPrice > game.price && (
              <div className="text-xs text-zinc-500 line-through">
                {formatVND(game.originalPrice)}
              </div>
            )}
          </div>
        </div>

        {/* Cover or Embedded WebGL/HTML5 Playable Frame */}
        {showPlayFrame && game.previewUrl ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
                <Play className="h-3.5 w-3.5" />
                Đang chạy bản chơi thử trực tiếp trên trình duyệt
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={game.previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-indigo-400"
                >
                  Mở toàn màn hình
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setShowPlayFrame(false)}
                  className="text-zinc-400 hover:text-red-400"
                >
                  Đóng khung chơi
                </button>
              </div>
            </div>
            <div className="aspect-video w-full overflow-hidden rounded-xl border border-indigo-500/30 bg-black">
              <iframe
                src={game.previewUrl}
                title={game.title}
                className="h-full w-full"
                allow="fullscreen; autoplay; gamepad"
              />
            </div>
          </div>
        ) : (
          <div className="relative aspect-video max-h-[420px] w-full overflow-hidden rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-gradient-to-br from-indigo-950/60 via-zinc-900 to-zinc-950 flex items-center justify-center">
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
              <Gamepad2 className="h-16 w-16 text-indigo-400/40" />
            )}

            {game.previewUrl && (
              <button
                type="button"
                onClick={() => setShowPlayFrame(true)}
                className="absolute inline-flex items-center gap-2 rounded-xl bg-black/75 hover:bg-indigo-600 text-white border border-white/20 px-5 py-3 text-sm font-medium backdrop-blur-md transition-colors shadow-lg"
              >
                <Play className="h-4 w-4 fill-current" />
                Chơi thử ngay trên Web
              </button>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {game.techStack.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 text-xs font-mono"
            >
              {tag}
            </span>
          ))}
        </div>

        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 whitespace-pre-line">
          {game.description}
        </p>

        {game.features.length > 0 && (
          <div className="space-y-2 pt-2">
            <h3 className="text-sm font-semibold">Điểm nổi bật của Game</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {game.features.map((feat, idx) => (
                <li key={idx} className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  {feat}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Action Bar: Free Trial vs Paid Game */}
        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {isFree ? (
              directFreeDownloadUrl ? (
                <button
                  type="button"
                  disabled={downloading}
                  onClick={() => handleDownload('full')}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs font-medium disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  {downloading ? 'Đang mở liên kết...' : 'Tải về chơi thử miễn phí (0đ)'}
                </button>
              ) : leadSent ? (
                <div className="flex items-center gap-2 text-sm text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Đã ghi nhận email! Hệ thống sẽ gửi link tải game về hộp thư của bạn.
                </div>
              ) : (
                <form onSubmit={handleLeadMagnet} className="flex flex-wrap items-center gap-2">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Nhập email để nhận link tải game 0đ..."
                    className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-xs w-64 focus:outline-none focus:border-indigo-500"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 text-white px-4 py-2 text-xs font-medium hover:bg-emerald-500"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Nhận Game 0đ
                  </button>
                </form>
              )
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setBuyOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 text-xs font-medium"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Mua bản đầy đủ ({formatVND(game.price)})
                </button>

                {game.demoUrl && (
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={() => handleDownload('demo')}
                    className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-4 py-2.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
                  >
                    <Download className="h-4 w-4 text-emerald-400" />
                    Tải bản Demo chơi thử
                  </button>
                )}
              </>
            )}

            {game.previewUrl && (
              <button
                type="button"
                onClick={() => setShowPlayFrame((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 px-4 py-2.5 text-xs font-medium hover:bg-indigo-500/20"
              >
                <Play className="h-3.5 w-3.5" />
                {showPlayFrame ? 'Ẩn khung chơi thử' : 'Chơi thử trên Web'}
              </button>
            )}
          </div>

          {game.previewUrl && (
            <a
              href={game.previewUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
            >
              Mở tab riêng
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {sponsor && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-zinc-500">Hạ tầng & Công cụ khuyên dùng:</p>
          <AffiliateBanner
            code={sponsor.code}
            name={sponsor.name}
            description={sponsor.description}
            category={sponsor.category}
          />
        </div>
      )}

      {/* VietQR Quick Checkout Modal */}
      {buyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bento-card w-full max-w-sm p-6 space-y-4 bg-white dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-indigo-400" />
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

            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3 text-xs space-y-1">
              <p className="font-medium truncate">{game.title}</p>
              <p className="text-indigo-400 font-semibold text-sm">{formatVND(game.price)}</p>
              <p className="text-zinc-500">
                Nội dung CK: <span className="font-mono text-zinc-300">{orderCode}</span>
              </p>
            </div>

            <div className="flex flex-col items-center rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white p-3">
              <img src={qrUrl} alt="VietQR Game Checkout" className="w-52 h-auto rounded" />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs">
              <div>
                <span className="text-zinc-500">{bankId}: </span>
                <span className="font-mono font-medium">{accountNo}</span>
              </div>
              <button
                type="button"
                onClick={handleCopyAccount}
                className="inline-flex items-center gap-1 text-indigo-400 hover:underline"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Đã copy' : 'Copy STK'}
              </button>
            </div>

            <p className="text-[11px] text-zinc-500 leading-relaxed">
              Sau khi chuyển khoản, gửi ảnh biên lai + mã <span className="font-mono">{orderCode}</span> về{' '}
              <a href="mailto:tantainguyen5342@gmail.com" className="text-indigo-400 hover:underline">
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
