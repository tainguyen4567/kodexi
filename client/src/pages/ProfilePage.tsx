import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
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
  Globe,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  Maximize2,
  MessageSquare,
  Package,
  Play,
  QrCode,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  User as UserIcon,
  Wrench,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { uploadService } from '../services/uploadService';
import {
  ProfileOrderItem,
  ProfileProductItem,
  PublicProfileData,
  UserLibrary,
} from '../types';
import { formatDate, formatVND } from '../utils/format';
import { SeoHead } from '../components/common/SeoHead';
import { AdminDashboardSkeleton } from '../components/common/Skeleton';
import { ImageCropModal } from '../components/common/ImageCropModal';

type ProfileTab = 'about' | 'library' | 'orders' | 'tools' | 'settings';

const QUICK_SAVED_TOOLS = [
  { name: 'QR gắn Logo', desc: 'Tạo QR độ phân giải cao', to: '/tools/tao-ma-qr-gan-logo' },
  { name: 'Nén ảnh WebP', desc: 'Giảm 80% dung lượng ảnh', to: '/tools/nen-anh-webp' },
  { name: 'Base64 / JWT / Hash', desc: 'Decode JWT & tạo SHA-256', to: '/tools/base64-jwt-sha256-uuid' },
  { name: 'Tạo mã VietQR', desc: 'QR chuyển khoản nhanh', to: '/tools/tao-ma-vietqr' },
];

export const ProfilePage: React.FC = () => {
  const { user, loading: authLoading, updateUserLocal, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<ProfileTab>('about');
  const [visitorPreview, setVisitorPreview] = useState(false);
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
  const [isProfileLocked, setIsProfileLocked] = useState(Boolean(user?.isProfileLocked));
  const [savingProfile, setSavingProfile] = useState(false);
  const [togglingLock, setTogglingLock] = useState(false);
  const [profileNotice, setProfileNotice] = useState('');
  const [profileError, setProfileError] = useState('');

  // Image crop, upload & lightbox states
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const [cropPending, setCropPending] = useState<{ file: File; mode: 'avatar' | 'cover' } | null>(
    null
  );
  const [uploadingTarget, setUploadingTarget] = useState<'avatar' | 'cover' | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const [lightbox, setLightbox] = useState<{ url: string; title: string; isAvatar?: boolean } | null>(
    null
  );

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
    setIsProfileLocked(Boolean(user.isProfileLocked));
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

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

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

  const allSkills = useMemo(() => {
    const set = new Set<string>();
    for (const entry of [...ownedCodes, ...ownedGames]) {
      for (const t of entry.item.techStack) set.add(t);
    }
    return set.size > 0
      ? Array.from(set).slice(0, 8)
      : ['React', 'TypeScript', 'Node.js', 'PostgreSQL'];
  }, [ownedCodes, ownedGames]);

  if (authLoading) {
    return <AdminDashboardSkeleton />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const displayName = user.name || user.email.split('@')[0];
  const displayHandle = user.handle ? `@${user.handle}` : `@${user.email.split('@')[0]}`;
  const publicProfilePath = user.handle ? `/u/${user.handle}` : `/u/${user.id}`;
  const initials =
    displayName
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

  const handleCopyValue = async (id: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleSelectRawImage = (
    mode: 'avatar' | 'cover',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setProfileError('Vui lòng chọn tệp hình ảnh (JPG, PNG, WebP hoặc AVIF).');
      return;
    }
    setProfileError('');
    setProfileNotice('');
    setCropPending({ file, mode });
  };

  const handleConfirmCropUpload = async (croppedFile: File) => {
    if (!cropPending) return;
    const target = cropPending.mode;
    setCropPending(null);

    setUploadingTarget(target);
    try {
      const uploadedUrl = await uploadService.uploadProfileImage(croppedFile);
      const updated = await authService.updateProfile(
        target === 'avatar' ? { avatarUrl: uploadedUrl } : { coverUrl: uploadedUrl }
      );
      if (target === 'avatar') setAvatarFailed(false);
      else setCoverFailed(false);
      updateUserLocal(updated);
      setProfileNotice(
        target === 'avatar'
          ? 'Đã cắt & cập nhật ảnh đại diện thành công!'
          : 'Đã cắt & cập nhật ảnh bìa thành công!'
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

  const handleToggleLock = async () => {
    const nextLocked = !Boolean(user.isProfileLocked);
    setProfileError('');
    setProfileNotice('');
    setTogglingLock(true);
    try {
      const updated = await authService.updateProfile({ isProfileLocked: nextLocked });
      updateUserLocal(updated);
      setIsProfileLocked(Boolean(updated.isProfileLocked));
      setProfileNotice(
        nextLocked
          ? 'Đã bật khóa hồ sơ: người lạ sẽ không thể xem thông tin và ảnh của bạn.'
          : 'Đã mở khóa hồ sơ: mọi người có thể xem trang cá nhân của bạn.'
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Không thể cập nhật quyền riêng tư';
      setProfileError(msg);
    } finally {
      setTogglingLock(false);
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
        isProfileLocked,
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

  const underlineTab = (id: ProfileTab, icon: React.ReactNode, label: string) => {
    const active = tab === id;
    return (
      <button
        type="button"
        onClick={() => setTab(id)}
        className={`inline-flex items-center gap-1.5 border-b-2 px-1 pb-3 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
          active
            ? 'border-amber-600 dark:border-[#D4AF37] text-zinc-900 dark:text-[#F5F2EA] font-semibold'
            : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
        }`}
      >
        {icon}
        {label}
      </button>
    );
  };

  if (visitorPreview && user.isProfileLocked) {
    return (
      <div className="w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-4 py-3 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-amber-800 dark:text-[#F3E5AB]">
            <Eye className="h-4 w-4" />
            Bạn đang xem trước giao diện khi người lạ truy cập {publicProfilePath}
          </span>
          <button
            type="button"
            onClick={() => setVisitorPreview(false)}
            className="gold-btn rounded-full px-4 py-1.5 text-xs font-semibold"
          >
            Quay lại chế độ Chủ tài khoản
          </button>
        </div>

        <LockedProfileCard name={displayName} handle={displayHandle} joinedLabel={joinedLabel} />
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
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
        onChange={(e) => handleSelectRawImage('avatar', e)}
        className="hidden"
      />
      <input
        ref={coverInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={(e) => handleSelectRawImage('cover', e)}
        className="hidden"
      />

      {visitorPreview && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-4 py-3 text-xs sm:text-sm">
          <span className="inline-flex items-center gap-2 font-medium text-amber-800 dark:text-[#F3E5AB]">
            <Eye className="h-4 w-4" />
            Đang xem ở chế độ Người lạ (Hồ sơ đang Công khai)
          </span>
          <button
            type="button"
            onClick={() => setVisitorPreview(false)}
            className="gold-btn rounded-full px-4 py-1.5 text-xs font-semibold"
          >
            Quay lại chế độ Chủ tài khoản
          </button>
        </div>
      )}

      {/* 1. FULL-WIDTH PROFILE CARD (Clean Reference Layout: Tall Banner -> Avatar + Stats/Actions -> Name/Bio -> Underline Tabs) */}
      <section className="bento-card border-amber-600/20 dark:border-[#D4AF37]/20">
        {/* Generous Full-Width Cover Banner */}
        <div
          onClick={() => {
            if (user.coverUrl && !coverFailed) {
              setLightbox({ url: user.coverUrl, title: `Ảnh bìa — ${displayName}` });
            }
          }}
          className={`relative h-52 sm:h-64 lg:h-72 w-full overflow-hidden rounded-t-2xl border-b border-zinc-200/80 dark:border-white/[0.08] bg-[#0e0f17] group ${
            user.coverUrl && !coverFailed ? 'cursor-zoom-in' : ''
          }`}
        >
          {user.coverUrl && !coverFailed ? (
            <img
              src={user.coverUrl}
              alt="Ảnh bìa hồ sơ"
              onError={() => setCoverFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.015]"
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
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/25 pointer-events-none" />

          {/* Top Bar on Banner */}
          <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {!visitorPreview && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setVisitorPreview(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/15 px-3 py-1 text-xs font-medium text-zinc-100 transition-colors"
                >
                  <Eye className="h-3.5 w-3.5 text-[#F3E5AB]" />
                  Xem như người lạ
                </button>
              )}

              <span
                className={`inline-flex items-center gap-1.5 rounded-full backdrop-blur-md border px-3 py-1 text-xs font-medium ${
                  user.isProfileLocked
                    ? 'bg-amber-950/75 border-[#D4AF37]/45 text-[#F3E5AB]'
                    : 'bg-emerald-950/65 border-emerald-400/35 text-emerald-200'
                }`}
              >
                {user.isProfileLocked ? (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    Đã khóa với người lạ
                  </>
                ) : (
                  <>
                    <Globe className="h-3.5 w-3.5" />
                    Hồ sơ công khai
                  </>
                )}
              </span>
            </div>

            {!visitorPreview && (
              <div className="flex items-center gap-2">
                {user.coverUrl && !coverFailed && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightbox({ url: user.coverUrl!, title: `Ảnh bìa — ${displayName}` });
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/20 px-3 py-1 text-xs font-medium text-zinc-100 transition-colors"
                  >
                    <Maximize2 className="h-3.5 w-3.5 text-[#F3E5AB]" />
                    Xem ảnh bìa
                  </button>
                )}
                <button
                  type="button"
                  disabled={uploadingTarget !== null}
                  onClick={(e) => {
                    e.stopPropagation();
                    coverInputRef.current?.click();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/20 px-3.5 py-1 text-xs font-medium text-zinc-100 transition-colors disabled:opacity-50"
                >
                  <Camera className="h-3.5 w-3.5 text-[#F3E5AB]" />
                  {uploadingTarget === 'cover' ? 'Đang tải...' : 'Đổi ảnh bìa'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Row 1 under Banner: Overlapping Avatar (Left) + Stats & Action Pills (Right) */}
        <div className="px-5 sm:px-8 pt-0 pb-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            {/* Avatar cleanly overlaps bottom-left edge of banner */}
            <div className="relative z-20 -mt-14 sm:-mt-16 h-28 w-28 sm:h-32 sm:w-32 shrink-0">
              <div
                onClick={() => {
                  if (user.avatarUrl && !avatarFailed) {
                    setLightbox({
                      url: user.avatarUrl,
                      title: `Ảnh đại diện — ${displayName}`,
                      isAvatar: true,
                    });
                  }
                }}
                className={`h-full w-full rounded-full overflow-hidden border-4 border-white dark:border-[#111118] shadow-2xl bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#9b761b] flex items-center justify-center ${
                  user.avatarUrl && !avatarFailed ? 'cursor-zoom-in' : ''
                }`}
              >
                {user.avatarUrl && !avatarFailed ? (
                  <img
                    src={user.avatarUrl}
                    alt={displayName}
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="font-serif text-3xl sm:text-4xl font-bold text-[#09090D]">
                    {initials}
                  </span>
                )}
              </div>

              {!visitorPreview && (
                <button
                  type="button"
                  disabled={uploadingTarget !== null}
                  onClick={(e) => {
                    e.stopPropagation();
                    avatarInputRef.current?.click();
                  }}
                  title="Chọn & cắt ảnh đại diện"
                  className="absolute bottom-1 right-1 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-[#F3E5AB] border-2 border-white dark:border-[#111118] shadow-md hover:scale-105 transition-transform disabled:opacity-50"
                >
                  <Camera className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Right Stats + Action Buttons aligned cleanly under banner */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 md:pt-3">
              <div className="flex items-center gap-5 sm:gap-7">
                <div>
                  <p className="font-mono text-lg sm:text-xl font-bold text-zinc-900 dark:text-[#F5F2EA]">
                    {ownedCodes.length + ownedGames.length}
                  </p>
                  <p className="text-xs text-zinc-500">Sản phẩm</p>
                </div>
                <div>
                  <p className="font-mono text-lg sm:text-xl font-bold text-zinc-900 dark:text-[#F5F2EA]">
                    {paidOrders.length}
                  </p>
                  <p className="text-xs text-zinc-500">Đơn VietQR</p>
                </div>
                <div>
                  <p className="font-mono text-lg sm:text-xl font-bold text-emerald-700 dark:text-emerald-400">
                    20+
                  </p>
                  <p className="text-xs text-zinc-500">Tools 0đ</p>
                </div>
              </div>

              {!visitorPreview && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={togglingLock}
                    onClick={handleToggleLock}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors disabled:opacity-50 ${
                      user.isProfileLocked
                        ? 'border-amber-600/45 dark:border-[#D4AF37]/45 bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#F3E5AB]'
                        : 'border-zinc-200 dark:border-white/[0.12] text-zinc-700 dark:text-zinc-200 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40'
                    }`}
                  >
                    <Lock className="h-3.5 w-3.5" />
                    {user.isProfileLocked ? 'Mở khóa hồ sơ' : 'Khóa với người lạ'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setTab('settings')}
                    className="gold-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Chỉnh sửa
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                    title="Đăng xuất"
                    className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-white/[0.12] px-3.5 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Row 2: Full-width Name, Badge, Bio, Handle (never squished next to Avatar) */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                {displayName}
              </h1>
              <span className="rounded-full border border-zinc-200 dark:border-white/[0.12] bg-zinc-100/80 dark:bg-white/[0.05] px-3 py-0.5 text-xs font-medium text-zinc-700 dark:text-zinc-200">
                {user.role === 'ADMIN' ? 'Admin Atelier' : 'Thành viên Atelier'}
              </span>
              {user.hasGoogle && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Google OAuth
                </span>
              )}
            </div>

            <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {user.bio ||
                'Thành viên hệ sinh thái Kodexi — khám phá Source Code chuẩn production, Game Studio và 20 công cụ Client-Side.'}
            </p>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono text-zinc-500 dark:text-zinc-400 pt-0.5">
              <span className="text-amber-700 dark:text-[#D4AF37] font-medium">
                {displayHandle}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {user.location || 'Việt Nam'}
              </span>
              <span>·</span>
              <span>Tham gia {joinedLabel}</span>
            </div>
          </div>

          {/* Row 3: Clean Underline Navigation Tabs */}
          {!visitorPreview && (
            <div className="border-t border-zinc-200/80 dark:border-white/[0.08] pt-3 flex items-center gap-6 overflow-x-auto">
              {underlineTab('about', <UserIcon className="h-4 w-4" />, 'Hồ sơ')}
              {underlineTab(
                'library',
                <Package className="h-4 w-4" />,
                `Kho tài nguyên (${ownedCodes.length + ownedGames.length})`
              )}
              {underlineTab(
                'orders',
                <QrCode className="h-4 w-4" />,
                `Lịch sử VietQR (${library.orders.length})`
              )}
              {underlineTab('tools', <Bookmark className="h-4 w-4" />, 'Web Tools')}
              {underlineTab('settings', <Settings className="h-4 w-4" />, 'Cài đặt tài khoản')}
            </div>
          )}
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

      {/* 2. TAB: ABOUT / OVERVIEW (Structured clean blocks like reference) */}
      {(visitorPreview || tab === 'about') && (
        <div className="space-y-5">
          <div className="bento-card p-5 sm:p-6 space-y-2">
            <h2 className="text-base font-semibold text-zinc-900 dark:text-[#F5F2EA]">Giới thiệu</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {user.bio ||
                'Thành viên hệ sinh thái Kodexi — khám phá Source Code chuẩn production, Game Studio và 20 công cụ Client-Side bảo mật tuyệt đối trên trình duyệt.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bento-card p-5 sm:p-6 space-y-2">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F5F2EA]">Địa điểm</h3>
              <p className="inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-300">
                <MapPin className="h-4 w-4 text-amber-700 dark:text-[#D4AF37]" />
                {user.location || 'Việt Nam'}
              </p>
            </div>

            <div className="bento-card p-5 sm:p-6 space-y-2">
              <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                Liên kết &amp; Bảo mật
              </h3>
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    handleCopyValue('about-link', `${window.location.origin}${publicProfilePath}`)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-white/[0.1] px-3 py-1.5 font-mono text-zinc-700 dark:text-zinc-300 hover:border-amber-600/45 dark:hover:border-[#D4AF37]/45"
                >
                  {copiedId === 'about-link' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedId === 'about-link' ? 'Đã sao chép URL' : publicProfilePath}
                </button>
                <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 dark:border-white/[0.1] px-3 py-1.5 text-zinc-600 dark:text-zinc-300">
                  {user.isProfileLocked ? (
                    <>
                      <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-[#D4AF37]" />
                      Riêng tư (Đã khóa)
                    </>
                  ) : (
                    <>
                      <Globe className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      Công khai
                    </>
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="bento-card p-5 sm:p-6 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-[#F5F2EA]">
              Công nghệ &amp; Kỹ năng quan tâm
            </h3>
            <div className="flex flex-wrap gap-2">
              {allSkills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-[#0B0B11] px-3.5 py-1 text-xs font-mono text-zinc-700 dark:text-zinc-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 3. TAB: LIBRARY */}
      {(visitorPreview || tab === 'library') && (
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

                  {order && !visitorPreview && (
                    <div className="pt-2.5 border-t border-zinc-200/80 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-zinc-500">Mã đơn:</span>
                        <span className="rounded bg-zinc-100 dark:bg-[#0B0B11] border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 text-amber-800 dark:text-[#F3E5AB]">
                          {order.orderCode}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyValue(order.id, order.orderCode)}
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

      {/* 4. TAB: ORDERS */}
      {!visitorPreview && tab === 'orders' && (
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

      {/* 5. TAB: TOOLS */}
      {!visitorPreview && tab === 'tools' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_SAVED_TOOLS.map((tool) => (
            <Link key={tool.to} to={tool.to} className="bento-card-hover p-5 space-y-2 group">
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

      {/* 6. TAB: SETTINGS */}
      {!visitorPreview && tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Edit Profile Form */}
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-7 bento-card p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl sm:text-2xl font-semibold">
                Thông tin Hồ sơ Cá nhân
              </h2>
              <button
                type="button"
                onClick={() =>
                  handleCopyValue('public-link', `${window.location.origin}${publicProfilePath}`)
                }
                className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-700 dark:text-[#D4AF37] hover:underline"
              >
                {copiedId === 'public-link' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedId === 'public-link' ? 'Đã copy link' : `Link: ${publicProfilePath}`}
              </button>
            </div>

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
                <label className="admin-label">Avatar URL (hoặc bấm máy ảnh để cắt ảnh)</label>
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
              <label className="admin-label">Ảnh bìa URL (hoặc bấm Đổi ảnh bìa để cắt 16:5)</label>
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

            {/* Privacy Lock Setting */}
            <label className="flex items-start gap-3 rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] p-3.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isProfileLocked}
                onChange={(e) => setIsProfileLocked(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-zinc-300 dark:border-zinc-700 accent-[#D4AF37]"
              />
              <div className="space-y-0.5">
                <span className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-amber-700 dark:text-[#D4AF37]" />
                  Khóa hồ sơ không cho người lạ xem
                </span>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Khi bật, người khác truy cập {publicProfilePath} sẽ không xem được ảnh đại diện, ảnh bìa và thông tin cá nhân của bạn.
                </p>
              </div>
            </label>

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
          <form
            onSubmit={handleSavePassword}
            className="lg:col-span-5 bento-card p-5 sm:p-6 space-y-4"
          >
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
                  <Lock className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="admin-input admin-input-icon-both"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Hiện/ẩn mật khẩu"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            <div>
              <label className="admin-label">Mật khẩu mới (tối thiểu 6 ký tự)</label>
              <div className="relative">
                <Lock className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="admin-input admin-input-icon-both"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Hiện/ẩn mật khẩu mới"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="admin-label">Xác nhận mật khẩu mới</label>
              <div className="relative">
                <Lock className="h-4 w-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="admin-input admin-input-icon-left"
                />
              </div>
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

      {/* Crop Modal */}
      {cropPending && (
        <ImageCropModal
          file={cropPending.file}
          mode={cropPending.mode}
          onCancel={() => setCropPending(null)}
          onConfirm={handleConfirmCropUpload}
        />
      )}

      {/* Lightbox Image Viewer */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full flex flex-col items-center space-y-3"
          >
            <div className="w-full flex items-center justify-between text-zinc-200 px-1">
              <p className="text-sm font-medium">{lightbox.title}</p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                aria-label="Đóng xem ảnh"
                className="rounded-full bg-white/10 hover:bg-white/20 p-2 text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={lightbox.url}
              alt={lightbox.title}
              className={`max-h-[78vh] w-auto object-contain shadow-2xl border border-white/15 rounded-2xl ${
                lightbox.isAvatar ? '' : 'w-full'
              }`}
            />
          </div>
        </div>
      )}
    </div>
  );
};

const LockedProfileCard: React.FC<{
  name: string;
  handle: string;
  joinedLabel: string;
}> = ({ name, handle, joinedLabel }) => (
  <div className="bento-card p-8 sm:p-14 text-center space-y-4 border-amber-600/25 dark:border-[#D4AF37]/25">
    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-amber-600/35 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-700 dark:text-[#F3E5AB]">
      <Lock className="h-7 w-7" />
    </div>
    <div className="space-y-1.5">
      <p className="text-xs font-mono text-amber-700 dark:text-[#D4AF37]">{handle}</p>
      <h1 className="font-serif text-2xl sm:text-3xl font-semibold">{name}</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto leading-relaxed">
        Chủ tài khoản đã bật chế độ <strong>Khóa hồ sơ riêng tư</strong>. Ảnh bìa, ảnh đại diện và thông tin cá nhân hiện đang được ẩn với người lạ.
      </p>
      <p className="text-xs font-mono text-zinc-500 pt-1">Thành viên từ {joinedLabel}</p>
    </div>
  </div>
);

export const PublicProfilePage: React.FC = () => {
  const { identifier } = useParams<{ identifier: string }>();
  const [profile, setProfile] = useState<PublicProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lightbox, setLightbox] = useState<{ url: string; title: string } | null>(null);

  useEffect(() => {
    if (!identifier) return;
    setLoading(true);
    setError('');
    authService
      .getPublicProfile(identifier)
      .then(setProfile)
      .catch(() => setError('Không tìm thấy hồ sơ người dùng này.'))
      .finally(() => setLoading(false));
  }, [identifier]);

  if (loading) return <AdminDashboardSkeleton />;

  if (error || !profile) {
    return (
      <div className="w-full bento-card p-8 text-center space-y-3 mt-6">
        <ShieldAlert className="h-10 w-10 text-red-400 mx-auto" />
        <p className="text-sm font-medium">{error || 'Không tìm thấy hồ sơ'}</p>
        <Link to="/" className="gold-btn inline-flex rounded-full px-4 py-2 text-xs font-semibold">
          Về trang chủ
        </Link>
      </div>
    );
  }

  if (profile.isOwner) {
    return <Navigate to="/profile" replace />;
  }

  const displayName = profile.name || 'Thành viên Kodexi';
  const displayHandle = profile.handle ? `@${profile.handle}` : `@user-${profile.id.slice(0, 6)}`;
  const joinedLabel = new Intl.DateTimeFormat('vi-VN', {
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(profile.createdAt));

  if (profile.locked) {
    return (
      <div className="w-full py-2">
        <SeoHead
          title={`${displayName} — Hồ sơ riêng tư`}
          description="Hồ sơ đang được khóa riêng tư."
          path={`/u/${identifier}`}
        />
        <LockedProfileCard name={displayName} handle={displayHandle} joinedLabel={joinedLabel} />
      </div>
    );
  }

  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join('') || 'KX';

  return (
    <div className="w-full space-y-6">
      <SeoHead
        title={`${displayName} (${displayHandle}) — Kodexi`}
        description={profile.bio || `Hồ sơ thành viên ${displayName} tại Kodexi`}
        path={`/u/${identifier}`}
      />
      <section className="bento-card border-amber-600/20 dark:border-[#D4AF37]/20">
        <div
          onClick={() => {
            if (profile.coverUrl) {
              setLightbox({ url: profile.coverUrl, title: `Ảnh bìa — ${displayName}` });
            }
          }}
          className={`relative h-52 sm:h-64 lg:h-72 w-full overflow-hidden rounded-t-2xl border-b border-zinc-200/80 dark:border-white/[0.08] bg-[#0e0f17] ${
            profile.coverUrl ? 'cursor-zoom-in' : ''
          }`}
        >
          {profile.coverUrl ? (
            <img src={profile.coverUrl} alt="Ảnh bìa" className="h-full w-full object-cover" />
          ) : (
            <div
              className="h-full w-full"
              style={{
                backgroundImage:
                  'radial-gradient(ellipse 75% 85% at 75% 15%, rgba(212, 175, 55, 0.34), transparent 62%), radial-gradient(ellipse 60% 70% at 15% 85%, rgba(99, 102, 241, 0.28), transparent 60%)',
              }}
            />
          )}
        </div>

        <div className="px-5 sm:px-8 pb-7 pt-0 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div
              onClick={() => {
                if (profile.avatarUrl) {
                  setLightbox({ url: profile.avatarUrl, title: `Ảnh đại diện — ${displayName}` });
                }
              }}
              className={`relative z-20 -mt-14 sm:-mt-16 h-28 w-28 sm:h-32 sm:w-32 shrink-0 rounded-full overflow-hidden border-4 border-white dark:border-[#111118] shadow-2xl bg-gradient-to-br from-[#F3E5AB] via-[#D4AF37] to-[#9b761b] flex items-center justify-center ${
                profile.avatarUrl ? 'cursor-zoom-in' : ''
              }`}
            >
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt={displayName} className="h-full w-full object-cover" />
              ) : (
                <span className="font-serif text-3xl sm:text-4xl font-bold text-[#09090D]">
                  {initials}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <div className="text-center px-2">
                <p className="font-mono text-lg font-bold text-amber-700 dark:text-[#F3E5AB]">
                  {profile.feedbackCount ?? 0}
                </p>
                <p className="text-[11px] text-zinc-500">Đánh giá &amp; Bình luận</p>
              </div>
              <Link
                to="/store"
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.1] px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Khám phá Kodexi
              </Link>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-serif text-2xl sm:text-3xl font-semibold">{displayName}</h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/15 px-2.5 py-0.5 text-[11px] font-mono text-amber-800 dark:text-[#F3E5AB]">
                <ShieldCheck className="h-3 w-3" />
                {profile.role === 'ADMIN' ? 'Atelier Team' : 'Thành viên Kodexi'}
              </span>
            </div>
            {profile.bio && (
              <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {profile.bio}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-zinc-500">
              <span className="text-amber-700 dark:text-[#D4AF37] font-medium">{displayHandle}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {profile.location || 'Việt Nam'}
              </span>
              <span>·</span>
              <span>Tham gia {joinedLabel}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Public Community Reviews & Comments */}
      <section className="bento-card p-6 sm:p-7 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-500">
              HOẠT ĐỘNG CỘNG ĐỒNG
            </p>
            <h2 className="font-serif text-xl font-semibold text-zinc-900 dark:text-[#F5F2EA]">
              Đánh giá &amp; Bình luận gần đây ({profile.feedbackCount ?? 0})
            </h2>
          </div>
        </div>

        {!profile.recentFeedbacks || profile.recentFeedbacks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-200 dark:border-white/[0.08] p-6 text-center text-xs text-zinc-500">
            Thành viên này chưa đăng đánh giá hoặc bình luận công khai nào.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {profile.recentFeedbacks.map((fb) => {
              const targetLink = fb.product
                ? fb.product.category === 'GAME'
                  ? `/games/${fb.product.slug}`
                  : `/store/${fb.product.slug}`
                : fb.post
                  ? `/blog/${fb.post.slug}`
                  : '/';
              const targetTitle = fb.product?.title || fb.post?.title || 'Kodexi';
              const targetKind = fb.product
                ? fb.product.category === 'GAME'
                  ? 'Game Store'
                  : 'Source Code'
                : 'Tech Blog';

              return (
                <Link
                  key={fb.id}
                  to={targetLink}
                  className="bento-card-hover p-4 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono uppercase tracking-wider text-amber-700 dark:text-[#D4AF37]">
                        {targetKind} {fb.parentId ? '· Phản hồi' : ''}
                      </span>
                      {!fb.parentId && (
                        <span className="inline-flex items-center gap-0.5 font-mono text-amber-600 dark:text-[#F3E5AB]">
                          <Star className="h-3 w-3 fill-amber-500 text-amber-500 dark:fill-[#D4AF37] dark:text-[#D4AF37]" />
                          {fb.rating}.0
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-[#F5F2EA] line-clamp-1">
                      {targetTitle}
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      &ldquo;{fb.comment}&rdquo;
                    </p>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" />
                      {formatDate(fb.createdAt)}
                    </span>
                    <span className="text-amber-700 dark:text-[#F3E5AB]">Xem ngữ cảnh →</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full flex flex-col items-center space-y-3"
          >
            <div className="w-full flex items-center justify-between text-zinc-200">
              <p className="text-sm font-medium">{lightbox.title}</p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded-full bg-white/10 hover:bg-white/20 p-2 text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={lightbox.url}
              alt={lightbox.title}
              className="max-h-[78vh] w-auto rounded-2xl object-contain shadow-2xl border border-white/15"
            />
          </div>
        </div>
      )}
    </div>
  );
};
