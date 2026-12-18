import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Activity,
  ArrowLeftRight,
  Binary,
  Braces,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  CreditCard,
  FileCode,
  GitCompare,
  Image as ImageIcon,
  KeyRound,
  Link2,
  Maximize2,
  Palette,
  QrCode,
  Regex,
  Search,
  ShieldCheck,
  Timer,
  TrendingUp,
  Type,
  Wrench,
  X,
} from 'lucide-react';
import { affiliateService } from '../services/affiliateService';
import { AffiliateLink } from '../types';
import { AffiliateBanner } from '../components/blog/AffiliateBanner';
import { CoffeeDonateBar } from '../components/monetization/CoffeeDonateBar';
import { AdSlot } from '../components/monetization/AdSlot';
import { SeoHead } from '../components/common/SeoHead';
import { SkeletonBox } from '../components/common/Skeleton';

const QrLogoGenerator = lazy(() =>
  import('../tools/QrLogoGenerator').then((m) => ({ default: m.QrLogoGenerator }))
);
const WebpCompressor = lazy(() =>
  import('../tools/WebpCompressor').then((m) => ({ default: m.WebpCompressor }))
);
const JsonSqlFormatter = lazy(() =>
  import('../tools/JsonSqlFormatter').then((m) => ({ default: m.JsonSqlFormatter }))
);
const VietQrGenerator = lazy(() =>
  import('../tools/VietQrGenerator').then((m) => ({ default: m.VietQrGenerator }))
);
const DevCryptoTools = lazy(() =>
  import('../tools/DevCryptoTools').then((m) => ({ default: m.DevCryptoTools }))
);
const RegexTester = lazy(() =>
  import('../tools/RegexTester').then((m) => ({ default: m.RegexTester }))
);
const TextSlugCounter = lazy(() =>
  import('../tools/TextSlugCounter').then((m) => ({ default: m.TextSlugCounter }))
);
const PasswordSecurityTool = lazy(() =>
  import('../tools/PasswordSecurityTool').then((m) => ({ default: m.PasswordSecurityTool }))
);
const GrossNetCalculator = lazy(() =>
  import('../tools/GrossNetCalculator').then((m) => ({ default: m.GrossNetCalculator }))
);
const ColorConverterTool = lazy(() =>
  import('../tools/ColorConverterTool').then((m) => ({ default: m.ColorConverterTool }))
);
const DiffCheckerTool = lazy(() =>
  import('../tools/DiffCheckerTool').then((m) => ({ default: m.DiffCheckerTool }))
);
const JsonCsvXmlTool = lazy(() =>
  import('../tools/JsonCsvXmlTool').then((m) => ({ default: m.JsonCsvXmlTool }))
);
const TimestampCronTool = lazy(() =>
  import('../tools/TimestampCronTool').then((m) => ({ default: m.TimestampCronTool }))
);
const CompoundLoanCalculator = lazy(() =>
  import('../tools/CompoundLoanCalculator').then((m) => ({ default: m.CompoundLoanCalculator }))
);
const UtmMetaGenerator = lazy(() =>
  import('../tools/UtmMetaGenerator').then((m) => ({ default: m.UtmMetaGenerator }))
);
const PomodoroWheelTool = lazy(() =>
  import('../tools/PomodoroWheelTool').then((m) => ({ default: m.PomodoroWheelTool }))
);
const ImageTransformTool = lazy(() =>
  import('../tools/ImageTransformTool').then((m) => ({ default: m.ImageTransformTool }))
);
const MarkdownPreviewTool = lazy(() =>
  import('../tools/MarkdownPreviewTool').then((m) => ({ default: m.MarkdownPreviewTool }))
);
const NumberBaseWordsTool = lazy(() =>
  import('../tools/NumberBaseWordsTool').then((m) => ({ default: m.NumberBaseWordsTool }))
);
const BmiUnitConverterTool = lazy(() =>
  import('../tools/BmiUnitConverterTool').then((m) => ({ default: m.BmiUnitConverterTool }))
);

type ToolId =
  | 'qr'
  | 'webp'
  | 'formatter'
  | 'vietqr'
  | 'devcrypto'
  | 'regex'
  | 'text'
  | 'password'
  | 'grossnet'
  | 'color'
  | 'diff'
  | 'jsoncsv'
  | 'timestamp'
  | 'compound'
  | 'utm'
  | 'pomodoro'
  | 'imgtransform'
  | 'markdown'
  | 'numberwords'
  | 'bmiunit';

type Category =
  | 'Tất cả'
  | 'Lập trình'
  | 'Hình ảnh & QR'
  | 'Văn bản'
  | 'Bảo mật'
  | 'Tài chính VN'
  | 'SEO & Tiện ích';

const CATEGORIES: Category[] = [
  'Tất cả',
  'Lập trình',
  'Hình ảnh & QR',
  'Văn bản',
  'Bảo mật',
  'Tài chính VN',
  'SEO & Tiện ích',
];

interface ToolMeta {
  id: ToolId;
  slug: string;
  name: string;
  desc: string;
  seoTitle: string;
  seoDesc: string;
  category: Category;
  icon: React.ReactNode;
}

const TOOLS: ToolMeta[] = [
  { id: 'qr', slug: 'tao-ma-qr-gan-logo', name: 'QR gắn Logo', desc: 'Tạo QR tùy chỉnh màu & chèn logo', seoTitle: 'Tạo mã QR gắn Logo miễn phí online', seoDesc: 'Công cụ tạo mã QR Code gắn logo thương hiệu, tùy chỉnh màu sắc và tải ảnh PNG nét cao 100% miễn phí trên trình duyệt.', category: 'Hình ảnh & QR', icon: <QrCode className="h-4 w-4 text-indigo-400" /> },
  { id: 'webp', slug: 'nen-anh-webp', name: 'Nén ảnh WebP', desc: 'Giảm dung lượng ảnh giữ nguyên nét', seoTitle: 'Nén ảnh WebP & Chuyển JPG/PNG sang WebP online', seoDesc: 'Giảm dung lượng ảnh đến 80% khi chuyển PNG, JPG sang WebP chuẩn SEO tốc độ cao, bảo mật tuyệt đối trên trình duyệt.', category: 'Hình ảnh & QR', icon: <ImageIcon className="h-4 w-4 text-emerald-400" /> },
  { id: 'formatter', slug: 'format-json-sql', name: 'JSON / SQL Format', desc: 'Format, validate & minify code', seoTitle: 'Format & Validate JSON, SQL Online miễn phí', seoDesc: 'Làm đẹp JSON, kiểm tra lỗi cú pháp JSON, format câu lệnh SQL và minify chỉ với 1 click.', category: 'Lập trình', icon: <Braces className="h-4 w-4 text-amber-400" /> },
  { id: 'devcrypto', slug: 'base64-jwt-sha256-uuid', name: 'Base64 / JWT / Hash', desc: 'Base64, URL, JWT Decoder, SHA-256 & UUID', seoTitle: 'Base64 Encode/Decode, JWT Decoder, SHA-256 & UUID v4', seoDesc: 'Bộ công cụ lập trình viên: mã hóa/giải mã Base64, URL, đọc JWT token, băm SHA-256 và tạo UUID v4.', category: 'Lập trình', icon: <KeyRound className="h-4 w-4 text-indigo-400" /> },
  { id: 'regex', slug: 'regex-tester', name: 'Regex Tester', desc: 'Kiểm tra biểu thức chính quy JS', seoTitle: 'Regex Tester Online — Kiểm tra Regular Expression', seoDesc: 'Test biểu thức chính quy JavaScript trực tiếp kèm mẫu Email, SĐT Việt Nam, URL có sẵn.', category: 'Lập trình', icon: <Regex className="h-4 w-4 text-pink-400" /> },
  { id: 'jsoncsv', slug: 'chuyen-doi-json-csv', name: 'JSON ↔ CSV', desc: 'Chuyển đổi qua lại JSON & CSV', seoTitle: 'Chuyển đổi JSON sang CSV và CSV sang JSON Online', seoDesc: 'Convert dữ liệu JSON array sang bảng CSV (mở được bằng Excel) và ngược lại nhanh chóng.', category: 'Lập trình', icon: <ArrowLeftRight className="h-4 w-4 text-amber-400" /> },
  { id: 'timestamp', slug: 'unix-timestamp-cron', name: 'Timestamp & Cron', desc: 'Đổi Unix Timestamp & giải mã Cron', seoTitle: 'Chuyển đổi Unix Timestamp & Cron Expression Helper', seoDesc: 'Đổi Unix Timestamp sang ngày giờ Việt Nam, ISO 8601 và kiểm tra lịch chạy Cron 5 tham số.', category: 'Lập trình', icon: <Clock className="h-4 w-4 text-blue-400" /> },
  { id: 'color', slug: 'chuyen-mau-hex-rgb-gradient', name: 'HEX ↔ RGB & Gradient', desc: 'Chuyển đổi hệ màu & CSS Gradient', seoTitle: 'Chuyển màu HEX sang RGB, HSL & Tạo CSS Gradient', seoDesc: 'Chuyển đổi hệ màu HEX, RGB, HSL và tạo mã CSS linear-gradient đẹp mắt cho Frontend.', category: 'Lập trình', icon: <Palette className="h-4 w-4 text-indigo-400" /> },
  { id: 'text', slug: 'dem-tu-tao-slug-tieng-viet', name: 'Đếm từ & Tạo Slug', desc: 'Bỏ dấu tiếng Việt, slug URL, lọc dòng', seoTitle: 'Đếm từ, Bỏ dấu tiếng Việt & Tạo Slug URL SEO', seoDesc: 'Đếm số từ/ký tự, chuyển chữ hoa thường, bỏ dấu tiếng Việt tạo slug URL chuẩn SEO và xóa dòng trùng.', category: 'Văn bản', icon: <Type className="h-4 w-4 text-cyan-400" /> },
  { id: 'diff', slug: 'so-sanh-van-ban-diff', name: 'So sánh Diff Checker', desc: 'So sánh khác biệt 2 đoạn văn bản/code', seoTitle: 'Diff Checker Online — So sánh 2 đoạn văn bản & Code', seoDesc: 'Tìm nhanh điểm khác nhau giữa 2 phiên bản văn bản hoặc source code theo từng dòng.', category: 'Văn bản', icon: <GitCompare className="h-4 w-4 text-indigo-400" /> },
  { id: 'password', slug: 'tao-kiem-tra-mat-khau', name: 'Tạo & Check Mật khẩu', desc: 'Sinh mật khẩu mạnh & đo độ an toàn', seoTitle: 'Tạo mật khẩu mạnh & Kiểm tra độ bảo mật Password', seoDesc: 'Sinh mật khẩu ngẫu nhiên an toàn bằng Web Crypto API và đánh giá độ mạnh mật khẩu.', category: 'Bảo mật', icon: <ShieldCheck className="h-4 w-4 text-emerald-400" /> },
  { id: 'grossnet', slug: 'tinh-luong-gross-net', name: 'Tính lương Gross → Net', desc: 'Tính BHXH, BHYT, BHTN & Thuế TNCN', seoTitle: 'Công cụ tính lương Gross sang Net & Thuế TNCN 2026', seoDesc: 'Tính chính xác lương Net thực nhận tại Việt Nam sau khi trừ BHXH 8%, BHYT 1.5%, BHTN 1% và thuế thu nhập cá nhân.', category: 'Tài chính VN', icon: <Calculator className="h-4 w-4 text-emerald-400" /> },
  { id: 'compound', slug: 'tinh-lai-kep-vay-ngan-hang', name: 'Lãi kép & Vay trả góp', desc: 'Tính tiết kiệm lãi kép & trả góp ngân hàng', seoTitle: 'Tính Lãi kép Tiết kiệm & Lịch trả góp Vay Ngân hàng', seoDesc: 'Tính toán lợi nhuận đầu tư lãi kép theo tháng/năm và số tiền phải trả hàng tháng khi vay mua nhà/xe.', category: 'Tài chính VN', icon: <TrendingUp className="h-4 w-4 text-emerald-400" /> },
  { id: 'vietqr', slug: 'tao-ma-vietqr', name: 'Tạo mã VietQR', desc: 'Tạo QR chuyển khoản ngân hàng nhanh', seoTitle: 'Tạo mã VietQR chuyển khoản ngân hàng miễn phí', seoDesc: 'Tạo nhanh mã QR chuyển khoản VietQR cho TPBank, MB, Vietcombank, Techcombank, ACB kèm số tiền và nội dung.', category: 'Tài chính VN', icon: <CreditCard className="h-4 w-4 text-blue-400" /> },
  { id: 'utm', slug: 'tao-utm-seo-meta-tags', name: 'UTM & SEO Meta Tags', desc: 'Tạo link UTM & thẻ Open Graph SEO', seoTitle: 'Tạo UTM Link Tracking & Open Graph SEO Meta Tags', seoDesc: 'Tạo đường dẫn gắn tham số UTM đo lường chiến dịch marketing và sinh thẻ HTML Meta SEO.', category: 'SEO & Tiện ích', icon: <Link2 className="h-4 w-4 text-indigo-400" /> },
  { id: 'pomodoro', slug: 'pomodoro-quay-so-ngau-nhien', name: 'Pomodoro & Random', desc: 'Đồng hồ 25 phút & quay số ngẫu nhiên', seoTitle: 'Đồng hồ Pomodoro 25 phút & Quay số chọn ngẫu nhiên', seoDesc: 'Tăng hiệu suất làm việc với đồng hồ Pomodoro 25 phút và công cụ chọn ngẫu nhiên (Random Picker).', category: 'SEO & Tiện ích', icon: <Timer className="h-4 w-4 text-rose-400" /> },
  { id: 'imgtransform', slug: 'resize-xoay-lat-anh', name: 'Resize & Xoay ảnh', desc: 'Đổi kích thước, xoay 90° & lật ảnh', seoTitle: 'Resize, Xoay 90 độ & Lật ảnh Online miễn phí', seoDesc: 'Thay đổi kích thước ảnh theo pixel, xoay ảnh và lật ảnh trực tiếp trên trình duyệt không giảm chất lượng.', category: 'Hình ảnh & QR', icon: <Maximize2 className="h-4 w-4 text-indigo-400" /> },
  { id: 'markdown', slug: 'markdown-sang-html', name: 'Markdown → HTML', desc: 'Chuyển đổi nhanh Markdown sang HTML', seoTitle: 'Chuyển đổi Markdown sang HTML Online miễn phí', seoDesc: 'Biên dịch cú pháp Markdown sang mã HTML sạch chỉ trong 1 giây.', category: 'Văn bản', icon: <FileCode className="h-4 w-4 text-amber-400" /> },
  { id: 'numberwords', slug: 'doc-so-tieng-viet-he-co-so', name: 'Đọc số & Hệ cơ số', desc: 'Đổi số thành chữ VN & Bin/Oct/Hex', seoTitle: 'Đổi số thành chữ Tiếng Việt & Chuyển hệ cơ số Bin/Hex', seoDesc: 'Đọc số tiền bằng chữ tiếng Việt chuẩn xác và quy đổi hệ nhị phân (Binary), bát phân, thập lục phân (Hex).', category: 'Tài chính VN', icon: <Binary className="h-4 w-4 text-cyan-400" /> },
  { id: 'bmiunit', slug: 'tinh-bmi-doi-du-lieu', name: 'BMI & Đổi dữ liệu', desc: 'Tính BMI sức khỏe & MB/GB/TB', seoTitle: 'Tính chỉ số BMI & Quy đổi đơn vị dữ liệu MB/GB/TB', seoDesc: 'Kiểm tra chỉ số khối cơ thể BMI và quy đổi nhanh dung lượng KB, MB, GB, TB.', category: 'SEO & Tiện ích', icon: <Activity className="h-4 w-4 text-rose-400" /> },
];

export const ToolsPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const workbenchRef = useRef<HTMLDivElement | null>(null);
  const [category, setCategory] = useState<Category>('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedToolUrl, setCopiedToolUrl] = useState(false);
  const cachedAffiliates = affiliateService.getCachedPublic();
  const [affiliates, setAffiliates] = useState<AffiliateLink[]>(
    cachedAffiliates ? cachedAffiliates.slice(0, 3) : []
  );

  const activeMeta = useMemo(() => {
    return TOOLS.find((t) => t.slug === slug) || TOOLS[0];
  }, [slug]);

  const activeTool = activeMeta.id;
  const activeIndex = useMemo(
    () => TOOLS.findIndex((t) => t.id === activeMeta.id),
    [activeMeta.id]
  );

  useEffect(() => {
    affiliateService
      .listPublic((data) => setAffiliates(data.slice(0, 3)))
      .then((data) => setAffiliates(data.slice(0, 3)))
      .catch(() => {});
  }, []);

  const visibleTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TOOLS.filter((t) => {
      const matchesCat = category === 'Tất cả' || t.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [category, searchQuery]);

  const handleSelectTool = (toolSlug: string) => {
    navigate(`/tools/${toolSlug}`);
    if (window.innerWidth < 1024 && workbenchRef.current) {
      setTimeout(() => {
        workbenchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const handleCopyToolLink = async () => {
    const url = `${window.location.origin}/tools/${activeMeta.slug}`;
    await navigator.clipboard.writeText(url);
    setCopiedToolUrl(true);
    setTimeout(() => setCopiedToolUrl(false), 1600);
  };

  const prevTool = TOOLS[(activeIndex - 1 + TOOLS.length) % TOOLS.length];
  const nextTool = TOOLS[(activeIndex + 1) % TOOLS.length];

  return (
    <div className="space-y-6 w-full">
      <SeoHead
        title={slug ? activeMeta.seoTitle : '20 Công cụ Online Miễn Phí cho Lập trình viên & Dân văn phòng'}
        description={
          slug
            ? activeMeta.seoDesc
            : 'Bộ 20 công cụ miễn phí 100% Client-Side: Tạo QR gắn logo, nén WebP, format JSON/SQL, tính lương Gross Net, tạo VietQR, Regex Tester...'
        }
        path={slug ? `/tools/${activeMeta.slug}` : '/tools'}
      />

      {/* Page Editorial Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-medium text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              100% Client-Side · Bảo mật tuyệt đối
            </span>
            <span className="font-mono text-zinc-500 dark:text-zinc-400">
              /tools/{activeMeta.slug} · Không gửi dữ liệu lên server
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight flex items-center gap-3 text-zinc-900 dark:text-[#F5F2EA]">
            <Wrench className="h-7 w-7 text-amber-700 dark:text-[#D4AF37] shrink-0" />
            {TOOLS.length} Công cụ Miễn phí cho Developer &amp; Tài chính VN
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
            Xử lý hoàn toàn trong RAM trình duyệt — phản hồi tức thì 0ms, miễn phí trọn đời và không giới hạn lượt dùng.
          </p>
        </div>

        {/* Quick tool search */}
        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm nhanh tool (QR, JSON, Gross...)"
            className="admin-input admin-input-icon-both py-2 text-xs sm:text-sm"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Xóa tìm kiếm"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const isSelected = category === cat;
          const count = cat === 'Tất cả' ? TOOLS.length : TOOLS.filter((t) => t.category === cat).length;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-4 py-1.5 text-xs sm:text-sm font-medium transition-all ${
                isSelected
                  ? 'gold-btn border-transparent font-semibold'
                  : 'border-zinc-200 dark:border-white/[0.1] bg-white/80 dark:bg-[#111118]/75 text-zinc-600 dark:text-zinc-300 hover:border-amber-600/45 dark:hover:border-[#D4AF37]/40 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Tool Selector Bento Grid (5 columns) */}
      {visibleTools.length === 0 ? (
        <div className="bento-card p-8 text-center space-y-2">
          <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Không tìm thấy công cụ phù hợp với &ldquo;{searchQuery}&rdquo;
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('Tất cả');
              setSearchQuery('');
            }}
            className="text-xs font-medium text-amber-700 dark:text-[#F3E5AB] hover:underline"
          >
            Xem lại toàn bộ 20 công cụ
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {visibleTools.map((tool) => {
            const isActive = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => handleSelectTool(tool.slug)}
                className={`group relative text-left rounded-xl border px-3.5 py-3 transition-all duration-200 ${
                  isActive
                    ? 'border-amber-600 dark:border-[#D4AF37] bg-amber-500/10 dark:bg-[#D4AF37]/12 shadow-[0_10px_28px_-14px_rgba(212,175,55,0.45)]'
                    : 'border-zinc-200/80 dark:border-white/[0.08] bg-white/85 dark:bg-[#111118]/75 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/35 hover:-translate-y-0.5'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0 font-semibold text-xs sm:text-sm text-zinc-900 dark:text-zinc-100">
                    <span className="shrink-0">{tool.icon}</span>
                    <span className="truncate">{tool.name}</span>
                  </div>
                  {isActive && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-amber-600 dark:bg-[#D4AF37]" />
                  )}
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                  {tool.desc}
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Workbench Container */}
      <div ref={workbenchRef} className="space-y-3 scroll-mt-28">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0E0E14]/90 px-4 py-2.5 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono uppercase tracking-wider text-zinc-400">
              Workbench #{String(activeIndex + 1).padStart(2, '0')}
            </span>
            <span className="text-zinc-400">•</span>
            <span className="rounded-md border border-zinc-200 dark:border-white/[0.1] px-2 py-0.5 text-[11px] text-zinc-600 dark:text-zinc-300">
              {activeMeta.category}
            </span>
            <span className="font-semibold text-zinc-900 dark:text-[#F5F2EA]">
              {activeMeta.name}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyToolLink}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-white/[0.1] px-2.5 py-1.5 text-xs text-zinc-600 dark:text-zinc-300 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 hover:text-zinc-900 dark:hover:text-white transition-colors"
            >
              {copiedToolUrl ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              {copiedToolUrl ? 'Đã sao chép link' : 'Chia sẻ tool'}
            </button>

            <div className="flex items-center rounded-lg border border-zinc-200 dark:border-white/[0.1] overflow-hidden">
              <button
                type="button"
                onClick={() => navigate(`/tools/${prevTool.slug}`)}
                title={`Công cụ trước: ${prevTool.name}`}
                className="p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/[0.06] hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate(`/tools/${nextTool.slug}`)}
                title={`Công cụ tiếp: ${nextTool.name}`}
                className="border-l border-zinc-200 dark:border-white/[0.1] p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-white/[0.06] hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Active Tool */}
        <Suspense
          fallback={
            <div className="bento-card p-6 space-y-4">
              <SkeletonBox className="h-5 w-48" />
              <SkeletonBox className="h-44 w-full rounded-xl" />
            </div>
          }
        >
          <div>
            {activeTool === 'qr' && <QrLogoGenerator />}
            {activeTool === 'webp' && <WebpCompressor />}
            {activeTool === 'formatter' && <JsonSqlFormatter />}
            {activeTool === 'vietqr' && <VietQrGenerator />}
            {activeTool === 'devcrypto' && <DevCryptoTools />}
            {activeTool === 'regex' && <RegexTester />}
            {activeTool === 'text' && <TextSlugCounter />}
            {activeTool === 'password' && <PasswordSecurityTool />}
            {activeTool === 'grossnet' && <GrossNetCalculator />}
            {activeTool === 'color' && <ColorConverterTool />}
            {activeTool === 'diff' && <DiffCheckerTool />}
            {activeTool === 'jsoncsv' && <JsonCsvXmlTool />}
            {activeTool === 'timestamp' && <TimestampCronTool />}
            {activeTool === 'compound' && <CompoundLoanCalculator />}
            {activeTool === 'utm' && <UtmMetaGenerator />}
            {activeTool === 'pomodoro' && <PomodoroWheelTool />}
            {activeTool === 'imgtransform' && <ImageTransformTool />}
            {activeTool === 'markdown' && <MarkdownPreviewTool />}
            {activeTool === 'numberwords' && <NumberBaseWordsTool />}
            {activeTool === 'bmiunit' && <BmiUnitConverterTool />}
          </div>
        </Suspense>
      </div>

      {/* Donate VietQR */}
      <CoffeeDonateBar />

      {affiliates.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Công cụ & Hạ tầng khuyên dùng (Sponsor)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {affiliates.map((aff) => (
              <AffiliateBanner
                key={aff.id}
                code={aff.code}
                name={aff.name}
                description={aff.description}
                category={aff.category}
              />
            ))}
          </div>
        </div>
      )}

      {/* AdSense / Adsterra Slot */}
      <AdSlot label="Kodexi Tools Sponsor" />
    </div>
  );
};
