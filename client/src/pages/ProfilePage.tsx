import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Gamepad2,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  Package,
  Play,
  QrCode,
  Settings,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { uploadService } from '../services/uploadService';
import { ProfileOrderItem, ProfileProductItem, UserLibrary } from '../types';
import { formatDate, formatVND } from '../utils/format';
import { SeoHead } from '../components/common/SeoHead';
import { AdminDashboardSkeleton } from '../components/common/Skeleton';

type ProfileTab = 'library' | 'orders' | 'tools' | 'settings';

const QUICK_SAVED_TOOLS = [
  { name: 'QR gắn Logo', desc: 'Tạo QR độ phân giải cao', to: '/tools/tao-ma-qr-gan-logo' },
  { name: 'Nén ảnh WebP', desc: 'Giảm 80% dung lượng ảnh', to: '/tools/nen-anh-webp' },
  { name: 'Base64 / JWT / Hash', desc: 'Decode JWT & tạo SHA-256', to: '/tools/base64-jwt-sha256-uuid' },
  { name: 'Tạo mã VietQR', desc: 'QR chuyển khoản nhanh', to: '/tools/tao-ma-vietqr' },
];

export const ProfilePage: React.FC = () => {
  const { user, loading: authLoading, updateUserLocal, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<ProfileTab>('library');
  const [library, setLibrary] = useState<UserLibrary>({ orders: [], freeProducts: [] });
  const [libLoading, setLibLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Edit Profile states
  const [name, setName] = useState(user?.name || '');
  const [handle, setHandle] = useState(user?.handle || '');
  const [location, setLocation] = useState(user?.location || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [coverUrl, setCoverUrl] = useState(user?.coverUrl || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  // Image upload & fallback states
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadingTarget, setUploadingTarget] = useState<'avatar' | 'cover' | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);

  // Password states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setHandle(user.handle || '');
    setLocation(user.location || '');
    setBio(user.bio || '');
    setAvatarUrl(user.avatarUrl || '');
    setCoverUrl(user.coverUrl || '');
    setAvatarFailed(false);
    setCoverFailed(false);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    setLibLoading(true);
    authService
      .getLibrary()
      .then(setLibrary)
      .catch(() => {})
      .finally(() => setLibLoading(false));
  }, [user?.id]);

  const paidOrders = useMemo(
    () => library.orders.filter((o) => o.status === 'PAID'),
    [library.orders]
  );

  const ownedCodes = useMemo(() => {
    const map = new Map<string, { item: ProfileProductItem; order?: ProfileOrderItem }>();
    for (const order of paidOrders) {
      if (order.product.category === 'SOURCE_CODE' && !map.has(order.product.id)) {
        map.set(order.product.id, { item: order.product, order });
      }
    }
    for (const freeItem of library.freeProducts) {
      if (freeItem.category === 'SOURCE_CODE' && !map.has(freeItem.id)) {
        map.set(freeItem.id, { item: freeItem });
      }
    }
    return Array.from(map.values());
  }, [paidOrders, library.freeProducts]);

  const ownedGames = useMemo(() => {
    const map = new Map<string, { item: ProfileProductItem; order?: ProfileOrderItem }>();
    for (const order of paidOrders) {
      if (order.product.category === 'GAME' && !map.has(order.product.id)) {
        map.set(order.product.id, { item: order.product, order });
      }
    }
    for (const freeItem of library.freeProducts) {
      if (freeItem.category === 'GAME' && !map.has(freeItem.id)) {
        map.set(freeItem.id, { item: freeItem });
      }
    }
    return Array.from(map.values());
  }, [paidOrders, library.freeProducts]);

  if (authLoading) {
    return <AdminDashboardSkeleton />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const displayName = user.name || user.email.split('@')[0];
  const displayHandle = user.handle ? `@${user.handle}` : `@${user.email.split('@')[0]}`;
  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'KX';
  const joinedLabel = user.createdAt
    ? new Intl.DateTimeFormat('vi-VN', { month: '2-digit', year: 'numeric' }).format(
        new Date(user.createdAt)
      )
    : '2026';

  const handleCopyKey = async (id: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleImagePick = async (
    target: 'avatar' | 'cover',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setProfileError('');
    setProfileNotice('');
    setUploadingTarget(target);
    try {
      const uploadedUrl = await uploadService.uploadProfileImage(file);
      const updated = await authService.updateProfile(
        target === 'avatar' ? { avatarUrl: uploadedUrl } : { coverUrl: uploadedUrl }
      );
      if (target === 'avatar') setAvatarFailed(false);
      else setCoverFailed(false);
      updateUserLocal(updated);
      setProfileNotice(
        target === 'avatar' ? 'Đã cập nhật ảnh đại diện!' : 'Đã cập nhật ảnh bìa hồ sơ!'
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (err instanceof Error ? err.message : 'Không thể tải ảnh lên');
      setProfileError(msg);
    } finally {
      setUploadingTarget(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    setProfileNotice('');
    setSavingProfile(true);
    try {
      const updated = await authService.updateProfile({
        name: name.trim(),
        handle: handle.trim().replace(/^@+/, ''),
        location: location.trim(),
        bio: bio.trim(),
        avatarUrl: avatarUrl.trim(),
        coverUrl: coverUrl.trim(),
      });
      updateUserLocal(updated);
      setProfileNotice('Đã lưu thông tin hồ sơ thành công!');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Không thể cập nhật hồ sơ, vui lòng kiểm tra lại';
      setProfileError(msg);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordNotice('');

    if (newPassword.length < 6) {
      setPasswordError('Mật khẩu mới tối thiểu 6 ký tự');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('Mật khẩu xác nhận không khớp');
      return;
    }

    setSavingPassword(true);
    try {
      const res = await authService.changePassword({
        ...(user.hasPassword ? { currentPassword } : {}),
        newPassword,
      });
      setPasswordNotice(res.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      updateUserLocal({ ...user, hasPassword: true });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Không thể cập nhật mật khẩu';
      setPasswordError(msg);
    } finally {
      setSavingPassword(false);
    }
  };

  const tabButton = (id: ProfileTab, icon: React.ReactNode, label: string) => {
    const active = tab === id;
    return (
      <button
        type="button"
        onClick={() => setTab(id)}
        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
          active
            ? 'gold-btn font-semibold'
            : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white'
        }`}
      >
        {icon}
        {label}
      </button>
    );
  };

  return (
    <div className="space-y-6">
      <SeoHead
        title={`${displayName} — Hồ sơ Kodexi`}
        description="Quản lý hồ sơ thành viên Kodexi, kho Source Code, Game Store đã sở hữu và lịch sử thanh toán VietQR."
        path="/profile"
      />

      {/* Hidden inputs for avatar / cover uploads */}
      <input
        ref={avatarInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={(e) => handleImagePick('avatar', e)}
        className="hidden"
      />
      <input
        ref={coverInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={(e) => handleImagePick('cover', e)}
        className="hidden"
      />

      {/* 1. LUXURY PROFILE HERO CARD */}
      <section className="bento-card border-amber-600/20 dark:border-[#D4AF37]/20">
        {/* Cover Banner */}
        <div className="relative h-40 sm:h-52 w-full overflow-hidden rounded-t-2xl border-b border-zinc-200/80 dark:border-white/[0.08] bg-[#0e0f17]">
          {user.coverUrl && !coverFailed ? (
            <img
              src={user.coverUrl}
              alt="Ảnh bìa hồ sơ"
              onError={() => setCoverFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div
              className="h-full w-full"
              style={{
                backgroundImage:
                  'radial-gradient(ellipse 75% 85% at 75% 15%, rgba(212, 175, 55, 0.34), transparent 62%), radial-gradient(ellipse 60% 70% at 15% 85%, rgba(99, 102, 241, 0.28), transparent 60%), linear-gradient(to right, rgba(212, 175, 55, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(212, 175, 55, 0.06) 1px, transparent 1px)',
                backgroundSize: '100% 100%, 100% 100%, 36px 36px, 36px 36px',
              }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/30 pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between gap-2 p-3.5 sm:p-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/65 backdrop-blur-md border border-white/15 px-3 py-1 text-xs font-medium text-zinc-100">
              <Eye className="h-3.5 w-3.5 text-[#F3E5AB]" />
              Chế độ: Chủ tài khoản
            </span>

            <button
              type="button"
              disabled={uploadingTarget !== null}
              onClick={() => coverInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/20 px-3.5 py-1 text-xs font-medium text-zinc-100 transition-colors disabled:opacity-50"
            >
              <Camera className="h-3.5 w-3.5 text-[#F3E5AB]" />
              {uploadingTarget === 'cover' ? 'Đang tải...' : 'Đổi ảnh bìa'}
            </button>
          </div>
        </div>

        {/* Profile Identity Row */}
        <div className="px-5 sm:px-7 pb-6 pt-0 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-5 min-w-0">
            {/* Avatar sits cleanly across the bottom edge of the cover without clipping camera button */}
            <div className="relative z-20 -mt-10 sm:-mt-12 h-20 w-20 sm:h-24 sm:w-24 shrink-0">
              <div className="h-full w-full rounded-full overflow-hidden border-4 border-white dark:border-[#111118] shadow-xl bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#9b761b] flex items-center justify-center">
                {user.avatarUrl && !avatarFailed ? (
                  <img
                    src={user.avatarUrl}
                    alt={displayName}
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-serif text-2xl sm:text-3xl font-bold text-[#09090D]">
                    {initials}
                  </span>
                )}
              </div>
              <button
                type="button"
                disabled={uploadingTarget !== null}
                onClick={() => avatarInputRef.current?.click()}
                title="Đổi ảnh đại diện"
                className="absolute -bottom-0.5 -right-0.5 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-[#F3E5AB] border-2 border-white dark:border-[#111118] shadow-md hover:scale-105 transition-transform disabled:opacity-50"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="min-w-0 space-y-1.5 pt-1 sm:pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                  {displayName}
                </h1>
                <span className="rounded-full border border-amber-600/35 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/15 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:text-[#F3E5AB]">
                  {user.role === 'ADMIN' ? 'Admin Atelier' : 'Thành viên Atelier'}
                </span>
                {user.hasGoogle && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Google OAuth
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-zinc-500 dark:text-zinc-400">
                <span className="text-amber-700 dark:text-[#D4AF37] font-medium">{displayHandle}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  {user.location || 'Việt Nam'}
                </span>
                <span>·</span>
                <span>Tham gia {joinedLabel}</span>
              </div>

              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 max-w-2xl leading-relaxed">
                {user.bio ||
                  'Thành viên hệ sinh thái Kodexi — khám phá Source Code chuẩn production, Game Studio và 20 công cụ Client-Side.'}
              </p>
            </div>
          </div>

          {/* Right Quick Stats + Actions */}
          <div className="flex flex-col sm:items-end gap-3.5 shrink-0 lg:pt-4">
            <div className="grid grid-cols-3 gap-4 sm:gap-6">
              <div>
                <p className="font-mono text-xl sm:text-2xl font-bold text-amber-700 dark:text-[#F3E5AB]">
                  {ownedCodes.length + ownedGames.length}
                </p>
                <p className="text-xs text-zinc-500">Sản phẩm có sẵn</p>
              </div>
              <div>
                <p className="font-mono text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                  {paidOrders.length}
                </p>
                <p className="text-xs text-zinc-500">Đơn đã thanh toán</p>
              </div>
              <div>
                <p className="font-mono text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                  20+
                </p>
                <p className="text-xs text-zinc-500">Web Tools 0đ</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setTab('settings')}
                className="gold-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Chỉnh sửa hồ sơ
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-white/[0.12] px-4 py-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-red-500 dark:hover:text-red-400 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Đăng xuất
              </button>
            </div>
          </div>
        </div>
      </section>

      {(profileNotice || profileError) && (
        <div
          className={`rounded-xl border px-4 py-2.5 text-xs sm:text-sm ${
            profileError
              ? 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {profileError || profileNotice}
        </div>
      )}

      {/* 2. PROFILE TABS */}
      <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-zinc-200 dark:border-white/[0.1] bg-white/85 dark:bg-[#111118]/85 p-1 backdrop-blur-md">
        {tabButton(
          'library',
          <Package className="h-3.5 w-3.5" />,
          `Kho tài nguyên (${ownedCodes.length + ownedGames.length})`
        )}
        {tabButton(
          'orders',
          <QrCode className="h-3.5 w-3.5" />,
          `Lịch sử VietQR (${library.orders.length})`
        )}
        {tabButton('tools', <Bookmark className="h-3.5 w-3.5" />, 'Web Tools & Khám phá')}
        {tabButton('settings', <Settings className="h-3.5 w-3.5" />, 'Cài đặt tài khoản')}
      </div>

      {/* 3. TAB CONTENTS */}
      {tab === 'library' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Source Code & SaaS Kits */}
          <div className="lg:col-span-7 space-y-3.5">
            <div className="flex items-end justify-between">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold">
                Source Code &amp; Starter Kits ({ownedCodes.length})
              </h2>
              <Link
                to="/store"
                className="text-xs sm:text-sm text-amber-700 dark:text-[#D4AF37] hover:underline"
              >
                Mở Digital Store →
              </Link>
            </div>

            {libLoading ? (
              <div className="bento-card p-6 text-sm text-zinc-500">Đang tải kho tài nguyên...</div>
            ) : ownedCodes.length === 0 ? (
              <div className="bento-card p-6 text-sm text-zinc-500">
                Bạn chưa sở hữu Source Code nào. Ghé Digital Store để tải bộ Starter 0đ!
              </div>
            ) : (
              ownedCodes.map(({ item, order }) => (
                <div
                  key={item.id}
                  className="bento-card p-4 sm:p-5 space-y-3 border-amber-600/20 dark:border-[#D4AF37]/20"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.price === 0 ? (
                          <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                            Miễn phí 0đ
                          </span>
                        ) : (
                          <span className="rounded bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                            Đã kích hoạt
                          </span>
                        )}
                        <span className="text-xs font-mono text-zinc-500">v{item.version}</span>
                      </div>
                      <Link
                        to={`/store/${item.slug}`}
                        className="block font-semibold text-base hover:text-amber-700 dark:hover:text-[#F3E5AB] transition-colors"
                      >
                        {item.title}
                      </Link>
                      {item.tagline && (
                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                          {item.tagline}
                        </p>
                      )}
                    </div>

                    {item.downloadUrl ? (
                      <a
                        href={item.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="gold-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shrink-0"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Tải mã nguồn
                      </a>
                    ) : (
                      <Link
                        to={`/store/${item.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-white/[0.12] px-4 py-2 text-xs font-medium hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 shrink-0"
                      >
                        Xem chi tiết →
                      </Link>
                    )}
                  </div>

                  {order && (
                    <div className="pt-2.5 border-t border-zinc-200/80 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-zinc-500">Mã đơn:</span>
                        <span className="rounded bg-zinc-100 dark:bg-[#0B0B11] border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 text-amber-800 dark:text-[#F3E5AB]">
                          {order.orderCode}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyKey(order.id, order.orderCode)}
                        className="inline-flex items-center gap-1 text-zinc-500 hover:text-amber-700 dark:hover:text-[#F3E5AB]"
                      >
                        {copiedId === order.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedId === order.id ? 'Đã sao chép' : 'Sao chép mã'}
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Right: Game Store Owned / Playable */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="flex items-end justify-between">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold">
                Game Store ({ownedGames.length})
              </h2>
              <Link
                to="/games"
                className="text-xs sm:text-sm text-zinc-500 hover:text-amber-700 dark:hover:text-[#D4AF37]"
              >
                Tất cả Game →
              </Link>
            </div>

            {ownedGames.length === 0 ? (
              <div className="bento-card p-6 text-sm text-zinc-500">
                Chưa có tựa game nào trong thư viện. Hãy ghé Game Store để chơi thử miễn phí!
              </div>
            ) : (
              ownedGames.map(({ item }) => (
                <Link
                  key={item.id}
                  to={`/games/${item.slug}`}
                  className="bento-card-hover p-4 flex items-center justify-between gap-3.5 group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-14 w-20 rounded-xl overflow-hidden border border-zinc-200 dark:border-white/[0.08] bg-zinc-900 flex items-center justify-center shrink-0">
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Gamepad2 className="h-5 w-5 text-violet-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <span className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                        {item.techStack.slice(0, 2).join(' · ') || 'Game'} ·{' '}
                        {item.price === 0 ? '0đ' : formatVND(item.price)}
                      </span>
                      <p className="font-semibold text-sm sm:text-base truncate group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
                        {item.title}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 inline-flex items-center gap-1 rounded-full border border-amber-600/35 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-medium text-amber-800 dark:text-[#F3E5AB]">
                    Chơi ngay
                    <Play className="h-3 w-3" />
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="bento-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold">
              Lịch sử giao dịch VietQR
            </h2>
            <span className="text-xs font-mono text-zinc-500">
              {library.orders.length} đơn hàng
            </span>
          </div>

          {library.orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-200 dark:border-white/[0.1] p-8 text-center space-y-2">
              <QrCode className="h-8 w-8 text-amber-700 dark:text-[#D4AF37] mx-auto opacity-80" />
              <p className="text-sm font-medium">Bạn chưa có giao dịch VietQR nào.</p>
              <p className="text-xs text-zinc-500">
                Khi bạn mua Source Code hoặc Game bản quyền, hóa đơn và mã tải về sẽ tự động đồng bộ tại đây.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {library.orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/70 dark:bg-[#0B0B11] p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-amber-800 dark:text-[#F3E5AB]">
                        {order.orderCode}
                      </span>
                      <span className="text-xs text-zinc-500">· {formatDate(order.createdAt)}</span>
                    </div>
                    <p className="text-sm font-semibold truncate">{order.product.title}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-sm font-semibold">
                      {formatVND(order.finalAmount)}
                    </span>
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-xs font-mono font-semibold ${
                        order.status === 'PAID'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                          : order.status === 'PENDING'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-[#F3E5AB] border border-amber-500/30'
                            : 'bg-red-500/15 text-red-500 border border-red-500/30'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'tools' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_SAVED_TOOLS.map((tool) => (
            <Link
              key={tool.to}
              to={tool.to}
              className="bento-card-hover p-5 space-y-2 group"
            >
              <div className="flex items-center justify-between">
                <Wrench className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <Sparkles className="h-4 w-4 text-amber-700 dark:text-[#D4AF37] opacity-70 group-hover:opacity-100" />
              </div>
              <h3 className="font-semibold text-base group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
                {tool.name}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">{tool.desc}</p>
            </Link>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Edit Profile Form */}
          <form onSubmit={handleSaveProfile} className="lg:col-span-7 bento-card p-5 sm:p-6 space-y-4">
            <h2 className="font-serif text-xl sm:text-2xl font-semibold">
              Thông tin Hồ sơ Cá nhân
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Họ và tên</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="admin-input"
                />
              </div>
              <div>
                <label className="admin-label">Handle (@tên_định_danh)</label>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="minhkhoi.dev"
                  className="admin-input font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Địa điểm / Thành phố</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="TP. Hồ Chí Minh"
                  className="admin-input"
                />
              </div>
              <div>
                <label className="admin-label">Avatar URL (hoặc bấm máy ảnh ở ảnh đại diện)</label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="admin-input"
                />
              </div>
            </div>

            <div>
              <label className="admin-label">Ảnh bìa URL (hoặc bấm Đổi ảnh bìa ở trên)</label>
              <input
                type="url"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                placeholder="https://..."
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Giới thiệu bản thân (Bio)</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Full-stack TypeScript & Game Developer..."
                className="admin-input"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="gold-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {savingProfile ? 'Đang lưu...' : 'Lưu thay đổi hồ sơ'}
            </button>
          </form>

          {/* Security & Password Card */}
          <form onSubmit={handleSavePassword} className="lg:col-span-5 bento-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-amber-700 dark:text-[#D4AF37]" />
              <h2 className="font-serif text-xl sm:text-2xl font-semibold">
                {user.hasPassword ? 'Đổi mật khẩu' : 'Tạo mật khẩu đăng nhập'}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              {user.hasPassword
                ? 'Cập nhật mật khẩu mới định kỳ để bảo vệ tài khoản và dữ liệu đơn hàng.'
                : 'Tài khoản của bạn tạo bằng Google OAuth. Đặt thêm mật khẩu để đăng nhập được bằng cả Email.'}
            </p>

            {passwordError && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500 dark:text-red-400">
                {passwordError}
              </div>
            )}

            {passwordNotice && (
              <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
                {passwordNotice}
              </div>
            )}

            {user.hasPassword && (
              <div>
                <label className="admin-label">Mật khẩu hiện tại</label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="admin-input pl-9 pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Hiện/ẩn mật khẩu"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="admin-label">Mật khẩu mới (tối thiểu 6 ký tự)</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Xác nhận mật khẩu mới</label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="••••••••"
                className="admin-input"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="gold-btn w-full rounded-xl py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50"
            >
              {savingPassword
                ? 'Đang cập nhật...'
                : user.hasPassword
                  ? 'Cập nhật mật khẩu'
                  : 'Tạo mật khẩu mới'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
