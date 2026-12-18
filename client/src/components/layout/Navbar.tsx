import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FileText,
  Gamepad2,
  LayoutDashboard,
  Link2,
  LogIn,
  LogOut,
  Moon,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  User as UserIcon,
  Wrench,
  X,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../services/productService';
import { postService } from '../../services/postService';
import { affiliateService } from '../../services/affiliateService';

const QUICK_TOOL_LINKS = [
  { label: 'Tạo mã QR gắn Logo', to: '/tools/tao-ma-qr-gan-logo' },
  { label: 'Nén ảnh WebP', to: '/tools/nen-anh-webp' },
  { label: 'Format JSON / SQL', to: '/tools/format-json-sql' },
  { label: 'Base64 / JWT / Hash', to: '/tools/base64-jwt-sha256-uuid' },
  { label: 'Tính lương Gross → Net', to: '/tools/tinh-luong-gross-net' },
  { label: 'Tạo mã VietQR', to: '/tools/tao-ma-vietqr' },
  { label: 'Regex Tester', to: '/tools/regex-tester' },
  { label: 'So sánh Diff Checker', to: '/tools/so-sanh-van-ban-diff' },
];

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isAdminRoute = pathname.startsWith('/admin');

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const products = (productService.getCachedPublic('SOURCE_CODE') || []).map((p) => ({
      id: p.id,
      label: p.title,
      group: 'Source Code',
      to: `/store/${p.slug}`,
      icon: <Package className="h-3.5 w-3.5 text-amber-400" />,
    }));
    const games = (productService.getCachedPublic('GAME') || []).map((g) => ({
      id: g.id,
      label: g.title,
      group: 'Game Store',
      to: `/games/${g.slug}`,
      icon: <Gamepad2 className="h-3.5 w-3.5 text-violet-400" />,
    }));
    const posts = (postService.getCachedPublic() || []).map((p) => ({
      id: p.id,
      label: p.title,
      group: 'Tech Blog',
      to: `/blog/${p.slug}`,
      icon: <FileText className="h-3.5 w-3.5 text-sky-400" />,
    }));
    const tools = QUICK_TOOL_LINKS.map((t) => ({
      id: t.to,
      label: t.label,
      group: 'Web Tool',
      to: t.to,
      icon: <Wrench className="h-3.5 w-3.5 text-emerald-400" />,
    }));

    const all = [...tools, ...products, ...games, ...posts];
    if (!q) return all.slice(0, 8);
    return all.filter(
      (item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q)
    ).slice(0, 10);
  }, [query, searchOpen]);

  const navPillClass = ({ isActive }: { isActive: boolean }) =>
    `px-3.5 py-1.5 rounded-full text-[13px] sm:text-sm whitespace-nowrap transition-all duration-200 inline-flex items-center gap-1.5 ${
      isActive
        ? 'bg-zinc-900 text-white dark:bg-[#D4AF37]/15 dark:text-[#F3E5AB] font-medium border border-zinc-800 dark:border-[#D4AF37]/35 shadow-sm'
        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-[#F5F2EA] border border-transparent'
    }`;

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs sm:text-[13px] whitespace-nowrap rounded-full px-3 py-1.5 transition-colors inline-flex items-center gap-1.5 ${
      isActive
        ? 'bg-amber-500/15 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#F3E5AB] font-medium border border-amber-600/35 dark:border-[#D4AF37]/35'
        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white'
    }`;

  const adminTabClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs sm:text-[13px] whitespace-nowrap rounded-full px-3.5 py-1.5 transition-all inline-flex items-center gap-1.5 ${
      isActive
        ? 'bg-zinc-900 text-white dark:bg-[#D4AF37] dark:text-[#09090D] font-semibold shadow-sm'
        : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-[#F5F2EA]'
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-zinc-200/90 dark:border-[#D4AF37]/15 bg-white/90 dark:bg-[#07070B]/85 backdrop-blur-xl">
        {/* Top subtle luxury announcement strip */}
        <div className="hidden lg:flex items-center justify-between px-4 sm:px-8 lg:px-12 py-1.5 border-b border-zinc-200/70 dark:border-white/[0.05] text-[11px] font-mono uppercase tracking-[0.12em] text-zinc-600 dark:text-zinc-400">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Hệ sinh thái mã nguồn · 20 Web Tools 100% Client-Side
          </span>
          <span>VietQR Tự Động · Source Code · Game Store · Tech Blog</span>
        </div>

        <div className="flex h-16 w-full items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <img
              src="/logo.png"
              alt="Kodexi logo"
              className="h-9 w-9 object-contain drop-shadow-[0_2px_10px_rgba(212,175,55,0.35)] transition-transform duration-300 group-hover:scale-105"
            />
            <div className="leading-tight">
              <span className="block font-semibold tracking-tight text-base sm:text-lg">Kodexi</span>
              <span className="block text-[11px] font-mono text-amber-700 dark:text-[#D4AF37]/85 tracking-wider">
                dev.platform
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 rounded-full border border-zinc-200 dark:border-white/[0.08] bg-zinc-100/90 dark:bg-[#111118]/85 p-1 backdrop-blur-md">
            <NavLink
              to="/store"
              onMouseEnter={() => productService.prefetchPublic('SOURCE_CODE')}
              className={navPillClass}
            >
              <Package className="h-4 w-4 text-amber-700 dark:text-[#D4AF37]" />
              Source Code
            </NavLink>
            <NavLink
              to="/games"
              onMouseEnter={() => productService.prefetchPublic('GAME')}
              className={navPillClass}
            >
              <Gamepad2 className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              Game Store
            </NavLink>
            <NavLink to="/tools" className={navPillClass}>
              <Wrench className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              Web Tools
            </NavLink>
            <NavLink
              to="/blog"
              onMouseEnter={() => postService.prefetchPublic()}
              className={navPillClass}
            >
              <FileText className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              Tech Blog
            </NavLink>
            <NavLink
              to="/deals"
              onMouseEnter={() => affiliateService.prefetchPublic()}
              className={navPillClass}
            >
              <Sparkles className="h-4 w-4 text-amber-600 dark:text-[#F3E5AB]" />
              Ưu đãi
            </NavLink>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-white/[0.1] bg-zinc-100/70 dark:bg-[#111118]/80 px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-[#F3E5AB] transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Tìm nhanh...</span>
              <kbd className="rounded border border-zinc-300 dark:border-zinc-700 px-1.5 py-0.5 text-[10px] font-mono">
                ⌘K
              </kbd>
            </button>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 dark:border-white/[0.1] text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-[#F3E5AB] transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                {user.role === 'ADMIN' ? (
                  <>
                    <Link
                      to="/admin"
                      onMouseEnter={() => {
                        productService.prefetchAdmin('SOURCE_CODE');
                        productService.prefetchAdmin('GAME');
                        postService.prefetchAdmin();
                        affiliateService.prefetchAdmin();
                      }}
                      className="gold-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Dashboard
                    </Link>
                    <Link
                      to="/profile"
                      title="Hồ sơ cá nhân"
                      className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 dark:border-white/[0.12] px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-amber-600/45 dark:hover:border-[#D4AF37]/40 transition-colors"
                    >
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.name || user.email}
                          className="h-5 w-5 rounded-full object-cover"
                        />
                      ) : (
                        <UserIcon className="h-3.5 w-3.5 text-amber-700 dark:text-[#D4AF37]" />
                      )}
                      <span className="hidden lg:inline max-w-[110px] truncate">
                        {user.handle ? `@${user.handle}` : user.name || 'Hồ sơ'}
                      </span>
                    </Link>
                  </>
                ) : (
                  <Link
                    to="/profile"
                    className="gold-btn inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs sm:text-[13px] font-semibold"
                  >
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name || user.email}
                        className="h-5 w-5 rounded-full object-cover border border-black/15"
                      />
                    ) : (
                      <UserIcon className="h-3.5 w-3.5" />
                    )}
                    <span className="max-w-[130px] truncate">
                      {user.handle ? `@${user.handle}` : user.name || user.email}
                    </span>
                  </Link>
                )}
                <button
                  onClick={logout}
                  title="Đăng xuất"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 dark:border-white/[0.1] text-zinc-500 hover:text-red-400 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/register"
                  className="hidden sm:inline-flex items-center rounded-full border border-zinc-200 dark:border-white/[0.12] px-3.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-amber-600/45 dark:hover:border-[#D4AF37]/40 transition-colors"
                >
                  Đăng ký
                </Link>
                <Link
                  to="/login"
                  className="gold-btn inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Đăng nhập
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile & Narrow Viewport Nav Row */}
        <nav className="flex md:hidden items-center gap-1.5 overflow-x-auto border-t border-zinc-200/70 dark:border-white/[0.06] px-4 py-2">
          <NavLink to="/store" className={mobileNavClass}>
            <Package className="h-3.5 w-3.5 text-amber-700 dark:text-[#D4AF37]" />
            Source Code
          </NavLink>
          <NavLink to="/games" className={mobileNavClass}>
            <Gamepad2 className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
            Game Store
          </NavLink>
          <NavLink to="/tools" className={mobileNavClass}>
            <Wrench className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Web Tools
          </NavLink>
          <NavLink to="/blog" className={mobileNavClass}>
            <FileText className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            Tech Blog
          </NavLink>
          <NavLink to="/deals" className={mobileNavClass}>
            <Sparkles className="h-3.5 w-3.5 text-amber-600 dark:text-[#F3E5AB]" />
            Ưu đãi
          </NavLink>
        </nav>

        {/* Executive Atelier Admin Navigation Strip */}
        {user?.role === 'ADMIN' && isAdminRoute && (
          <div className="border-t border-zinc-200/70 dark:border-[#D4AF37]/15 px-4 sm:px-8 lg:px-12 py-2 bg-zinc-100/80 dark:bg-[#0D0D14]/95 flex flex-wrap items-center justify-between gap-2">
            <nav className="flex items-center gap-1.5 overflow-x-auto">
              <NavLink to="/admin" end className={adminTabClass}>
                <LayoutDashboard className="h-3.5 w-3.5" />
                Tổng quan
              </NavLink>
              <NavLink
                to="/admin/products"
                onMouseEnter={() => productService.prefetchAdmin('SOURCE_CODE')}
                className={adminTabClass}
              >
                <Package className="h-3.5 w-3.5" />
                Quản lý Source Code
              </NavLink>
              <NavLink
                to="/admin/games"
                onMouseEnter={() => productService.prefetchAdmin('GAME')}
                className={adminTabClass}
              >
                <Gamepad2 className="h-3.5 w-3.5" />
                Quản lý Game Store
              </NavLink>
              <NavLink
                to="/admin/posts"
                onMouseEnter={() => postService.prefetchAdmin()}
                className={adminTabClass}
              >
                <FileText className="h-3.5 w-3.5" />
                Quản lý Tech Blog
              </NavLink>
              <NavLink
                to="/admin/affiliates"
                onMouseEnter={() => affiliateService.prefetchAdmin()}
                className={adminTabClass}
              >
                <Link2 className="h-3.5 w-3.5" />
                Quản lý Affiliate
              </NavLink>
            </nav>

            <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Executive Atelier · Online
            </span>
          </div>
        )}
      </header>

      {/* Quick Command Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 backdrop-blur-sm p-4 pt-20"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="bento-card w-full max-w-lg overflow-hidden bg-white dark:bg-[#111118] border-[#D4AF37]/30 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-zinc-200 dark:border-white/[0.08] px-4 py-3">
              <Search className="h-4 w-4 text-[#D4AF37]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm nhanh công cụ, Source Code, Game, bài viết..."
                className="flex-1 bg-transparent text-sm focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {searchResults.length === 0 ? (
                <p className="py-6 text-center text-xs text-zinc-500">Không tìm thấy kết quả phù hợp.</p>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={`${item.group}-${item.id}`}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery('');
                      navigate(item.to);
                    }}
                    className="w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-xs hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-colors"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {item.icon}
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    <span className="shrink-0 rounded-md border border-zinc-200 dark:border-white/[0.08] px-2 py-0.5 text-[10px] font-mono text-zinc-500">
                      {item.group}
                    </span>
                  </button>
                ))
              )}
            </div>
            <div className="border-t border-zinc-200 dark:border-white/[0.06] px-4 py-2 flex items-center justify-between text-[10px] text-zinc-500 font-mono">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-[#D4AF37]" />
                Kodexi Quick Jump
              </span>
              <span>ESC để đóng</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
