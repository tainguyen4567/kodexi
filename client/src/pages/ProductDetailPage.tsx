import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  Layers,
  Mail,
  Package,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Terminal,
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

type DetailTab = 'features' | 'stack' | 'guide';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const cachedProduct = slug ? productService.getCachedBySlug(slug) : null;
  const cachedAffiliates = affiliateService.getCachedPublic();
  const cachedAllProducts = productService.getCachedPublic('SOURCE_CODE');

  const [product, setProduct] = useState<Product | null>(cachedProduct);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>(
    cachedAllProducts ? cachedAllProducts.filter((p) => p.slug !== slug).slice(0, 3) : []
  );
  const [sponsor, setSponsor] = useState<AffiliateLink | null>(cachedAffiliates?.[0] ?? null);
  const [loading, setLoading] = useState(!cachedProduct);

  const [activeTab, setActiveTab] = useState<DetailTab>('features');
  const [email, setEmail] = useState(user?.email || '');
  const [leadSent, setLeadSent] = useState(false);
  const [sendingLead, setSendingLead] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [buyOpen, setBuyOpen] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);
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
    setProduct(preCached);
    setLoading(!preCached);
    setLeadSent(false);
    setActiveTab('features');

    productService
      .getBySlug(slug, setProduct)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));

    productService
      .listPublic(
        (list) => setRelatedProducts(list.filter((p) => p.slug !== slug).slice(0, 3)),
        'SOURCE_CODE'
      )
      .then((list) => setRelatedProducts(list.filter((p) => p.slug !== slug).slice(0, 3)))
      .catch(() => {});

    affiliateService
      .listPublic((list) => setSponsor(list[0] || null))
      .then((list) => setSponsor(list[0] || null))
      .catch(() => {});
  }, [slug]);

  const orderCode = useMemo(() => {
    if (!product) return 'KDXCODE';
    const shortSlug = product.slug.replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase();
    return `KDX${shortSlug || 'CODE'}`;
  }, [product]);

  const bankId = import.meta.env.VITE_DONATE_BANK_ID || 'TPB';
  const accountNo = import.meta.env.VITE_DONATE_ACCOUNT_NO || '32123122004';
  const accountName = import.meta.env.VITE_DONATE_ACCOUNT_NAME || 'NGUYEN TAN TAI';

  const qrUrl = product
    ? `https://img.vietqr.io/image/${bankId}-${encodeURIComponent(
        accountNo
      )}-compact2.png?amount=${product.price}&addInfo=${encodeURIComponent(
        orderCode
      )}&accountName=${encodeURIComponent(accountName)}`
    : '';

  const handleLeadMagnet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !email.trim()) return;
    setSendingLead(true);
    try {
      await subscriberService.subscribe(email.trim(), 'LEAD_MAGNET', product.id);
      setLeadSent(true);
    } finally {
      setSendingLead(false);
    }
  };

  const handleFreeDownload = async () => {
    if (!product) return;
    setDownloading(true);
    try {
      const res = await productService.trackDownload(product.slug, 'full');
      setProduct((prev) => (prev ? { ...prev, downloadCount: res.downloadCount } : prev));
      window.open(res.downloadUrl, '_blank', 'noopener,noreferrer');
    } catch {
      if (product.downloadUrl) {
        window.open(product.downloadUrl, '_blank', 'noopener,noreferrer');
      }
    } finally {
      setDownloading(false);
    }
  };

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 1600);
  };

  const handleCopyAccount = async () => {
    await navigator.clipboard.writeText(accountNo);
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 1500);
  };

  if (loading) return <DetailPageSkeleton maxWidthClass="w-full" />;
  if (!product) return <div className="text-sm text-red-400">Không tìm thấy sản phẩm.</div>;

  const isFree = product.price === 0;

  return (
    <div className="space-y-8 w-full">
      <SeoHead
        title={product.title}
        description={product.tagline || product.description.slice(0, 155)}
        path={`/store/${product.slug}`}
        image={product.thumbnailUrl || undefined}
      />

      {/* Top Breadcrumb & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
          <Link
            to="/store"
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-white/80 dark:bg-[#111118]/80 px-3 py-1.5 text-zinc-600 dark:text-zinc-300 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại Store
          </Link>
          <span className="text-zinc-400">/</span>
          <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400 truncate max-w-[260px]">
            {product.slug}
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

      {/* Main 12-Col Showcase Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Main Showcase */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {/* Hero Presentation Card */}
          <div className="bento-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="rounded-full border border-zinc-200 dark:border-white/[0.1] bg-zinc-100/80 dark:bg-white/[0.04] px-2.5 py-1 font-mono text-zinc-600 dark:text-zinc-300">
                Version {product.version}
              </span>
              <span
                className={`rounded-full border px-2.5 py-1 font-medium ${
                  isFree
                    ? 'border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                    : 'border-amber-600/30 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#F3E5AB]'
                }`}
              >
                {isFree ? 'Miễn phí 0đ · Lead Magnet' : 'Premium Source Code'}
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
                {product.downloadCount.toLocaleString('vi-VN')} lượt tải
              </span>
            </div>

            <div className="space-y-2.5">
              <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.15] text-zinc-900 dark:text-[#F5F2EA]">
                {product.title}
              </h1>
              {product.tagline && (
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {product.tagline}
                </p>
              )}
            </div>

            {product.techStack.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-[#0B0B11] px-2.5 py-1 text-xs font-mono text-zinc-700 dark:text-zinc-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            {/* Visual Preview Container */}
            <div className="relative overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] bg-gradient-to-br from-zinc-900 via-[#12121a] to-zinc-950">
              {product.thumbnailUrl ? (
                <img
                  src={product.thumbnailUrl}
                  alt={product.title}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="w-full aspect-[16/9] max-h-[420px] object-cover"
                />
              ) : (
                <div className="aspect-[16/9] max-h-[360px] flex flex-col items-center justify-center gap-3 text-amber-500/50">
                  <Package className="h-14 w-14" />
                  <span className="font-mono text-xs text-zinc-400">
                    Kodexi Verified Source Architecture
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] bg-black/55 px-4 py-2.5 text-[11px] font-mono text-zinc-300 backdrop-blur-md">
                <span className="truncate">
                  {product.techStack.slice(0, 4).join(' + ') || 'Production-Ready Codebase'}
                </span>
                <span className="text-emerald-400 shrink-0">Clean Architecture · Ready to Deploy</span>
              </div>
            </div>
          </div>

          {/* Detail Tabs Card */}
          <div className="bento-card p-6 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center gap-5 border-b border-zinc-200 dark:border-white/[0.08] text-sm">
              {[
                { id: 'features' as const, label: 'Tính năng & Tổng quan', icon: Sparkles },
                { id: 'stack' as const, label: 'Công nghệ & Kiến trúc', icon: Layers },
                { id: 'guide' as const, label: 'Cài đặt nhanh', icon: Terminal },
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

            {activeTab === 'features' && (
              <div className="space-y-5">
                <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-line">
                  {product.description}
                </p>

                {product.features.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {product.features.map((feat, idx) => (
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
                )}
              </div>
            )}

            {activeTab === 'stack' && (
              <div className="space-y-4">
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  Dự án được tổ chức theo cấu trúc mô-đun rõ ràng, dễ mở rộng và tối ưu để triển khai thực tế ngay.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-[#0B0B11]/80 p-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                      <Code2 className="h-4 w-4 text-amber-600 dark:text-[#D4AF37]" />
                      Ngăn xếp công nghệ chính
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {product.techStack.length > 0 ? (
                        product.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-zinc-200 dark:border-white/[0.1] px-2 py-0.5 text-[11px] font-mono text-zinc-600 dark:text-zinc-300"
                          >
                            {tech}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-zinc-500">Full-stack chuẩn production</span>
                      )}
                    </div>
                  </div>
                  <div className="rounded-xl border border-zinc-200/80 dark:border-white/[0.07] bg-zinc-50/70 dark:bg-[#0B0B11]/80 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                      <FolderGit2 className="h-4 w-4 text-emerald-500" />
                      Phiên bản & Đóng gói
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Version {product.version} · Đóng gói đầy đủ mã nguồn (.zip), file cấu hình môi trường mẫu và tài liệu hướng dẫn.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'guide' && (
              <div className="space-y-3">
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
                  Quy trình chạy dự án trên máy local sau khi tải mã nguồn về:
                </p>
                <div className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-950 p-4 font-mono text-xs text-zinc-200 space-y-1.5 overflow-x-auto">
                  <p className="text-zinc-500"># 1. Giải nén file tải về &amp; cài đặt dependencies</p>
                  <p>npm install</p>
                  <p className="text-zinc-500 pt-1"># 2. Cấu hình biến môi trường (.env)</p>
                  <p>cp .env.example .env</p>
                  <p className="text-zinc-500 pt-1"># 3. Khởi chạy môi trường phát triển</p>
                  <p>npm run dev</p>
                </div>
              </div>
            )}
          </div>

          {/* Community Feedback & Rating */}
          <FeedbackSection
            targetType="PRODUCT"
            targetId={product.id}
            sectionTitle="Đánh giá Source Code"
            verifiedBadgeLabel="Đã sở hữu"
            placeholder="Nhận xét về cấu trúc code, tài liệu hoặc trải nghiệm cài đặt..."
            onSummaryChange={setFeedbackStats}
          />
        </div>

        {/* Right Sticky Purchase / Action Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
          <div className="bento-card p-6 space-y-5 border-amber-600/25 dark:border-[#D4AF37]/25">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-amber-700 dark:text-[#D4AF37]">
                {isFree ? 'GÓI MÃ NGUỒN MỞ' : 'BẢN QUYỀN SOURCE CODE'}
              </span>
              <span className="rounded-md border border-zinc-200 dark:border-white/[0.1] px-2 py-0.5 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                Commercial / MIT
              </span>
            </div>

            <div>
              <div className="font-serif text-3xl font-bold text-amber-700 dark:text-[#F3E5AB]">
                {formatVND(product.price)}
              </div>
              {product.originalPrice && product.originalPrice > product.price && (
                <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                  <span className="line-through">{formatVND(product.originalPrice)}</span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Tiết kiệm {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                  </span>
                </div>
              )}
            </div>

            {isFree ? (
              <div className="space-y-3">
                {leadSent ? (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      Đã xác nhận email! Bạn có thể tải ngay.
                    </div>
                    {product.downloadUrl ? (
                      <button
                        type="button"
                        disabled={downloading}
                        onClick={handleFreeDownload}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-50"
                      >
                        <Download className="h-4 w-4" />
                        {downloading ? 'Đang mở link tải...' : 'Tải Source Code (.zip)'}
                      </button>
                    ) : (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Liên kết tải về sẽ được gửi trực tiếp tới email của bạn.
                      </p>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleLeadMagnet} className="space-y-2.5">
                    <label className="text-xs text-zinc-500 dark:text-zinc-400 block">
                      Nhận link tải .ZIP qua Email miễn phí:
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Nhập email để nhận link tải 0đ..."
                      className="admin-input text-xs sm:text-sm"
                    />
                    <button
                      type="submit"
                      disabled={sendingLead}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60"
                    >
                      <Mail className="h-4 w-4" />
                      {sendingLead ? 'Đang xử lý...' : 'Nhận Source Code 0đ'}
                    </button>
                  </form>
                )}

                {product.downloadUrl && !leadSent && (
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={handleFreeDownload}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 dark:border-white/[0.1] px-4 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Tải nhanh trực tiếp
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setBuyOpen(true)}
                  className="gold-btn w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Mua ngay qua VietQR ({formatVND(product.price)})
                </button>
                <p className="text-[11px] text-center text-zinc-500 dark:text-zinc-400">
                  Mở khóa kho tải trọn đời &amp; cập nhật phiên bản mới
                </p>
              </div>
            )}

            {product.previewUrl && (
              <a
                href={product.previewUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 dark:border-white/[0.12] px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:border-amber-600/45 dark:hover:border-[#D4AF37]/45 transition-colors"
              >
                Xem Live Demo
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}

            <div className="border-t border-zinc-200 dark:border-white/[0.08] pt-4 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                Dùng cho dự án cá nhân &amp; thương mại
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-600 dark:text-[#D4AF37] shrink-0" />
                Kiểm duyệt chất lượng bởi Kodexi Atelier
              </div>
            </div>
          </div>

          {/* Maintainer / Studio Card */}
          <div className="bento-card p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber-600/35 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/15 font-serif font-bold text-amber-800 dark:text-[#F3E5AB]">
                KX
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-zinc-900 dark:text-[#F5F2EA] truncate">
                  Kodexi Dev Atelier
                </p>
                <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate">
                  @kodexi · Official Maintainer
                </p>
              </div>
            </div>
            <Link
              to="/contact"
              className="shrink-0 text-xs font-medium text-amber-700 dark:text-[#F3E5AB] hover:underline"
            >
              Hỗ trợ →
            </Link>
          </div>

          {sponsor && (
            <div className="space-y-2">
              <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                Hạ tầng khuyên dùng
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

      {/* Related Source Codes */}
      {relatedProducts.length > 0 && (
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-500">
                KHO MÃ NGUỒN KODEXI
              </p>
              <h2 className="font-serif text-xl sm:text-2xl font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                Source Code liên quan
              </h2>
            </div>
            <Link
              to="/store"
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-amber-700 dark:text-[#F3E5AB] hover:underline"
            >
              Xem tất cả
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedProducts.map((item) => (
              <Link
                key={item.id}
                to={`/store/${item.slug}`}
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
                      {item.price === 0 ? 'Miễn phí 0đ' : formatVND(item.price)}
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
                  Xem chi tiết →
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
                <h3 className="font-semibold text-sm">Thanh toán Source Code VietQR</h3>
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
              <p className="font-medium truncate">{product.title}</p>
              <p className="text-amber-700 dark:text-[#F3E5AB] font-semibold text-sm">
                {formatVND(product.price)}
              </p>
              <p className="text-zinc-500">
                Nội dung CK: <span className="font-mono text-zinc-700 dark:text-zinc-300">{orderCode}</span>
              </p>
            </div>

            <div className="flex flex-col items-center rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-white p-3">
              <img src={qrUrl} alt="VietQR Source Code Checkout" className="w-52 h-auto rounded" />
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
              để kích hoạt link tải &amp; cập nhật trọn đời.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
