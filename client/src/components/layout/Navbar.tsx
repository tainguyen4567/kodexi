import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Gamepad2, LogIn, LogOut, Moon, ShieldCheck, Sun, User as UserIcon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../services/productService';
import { postService } from '../../services/postService';
import { affiliateService } from '../../services/affiliateService';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm whitespace-nowrap transition-colors inline-flex items-center gap-1.5 ${
      isActive
        ? 'text-zinc-900 dark:text-white font-medium'
        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
    }`;

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    `text-xs whitespace-nowrap rounded-md px-2.5 py-1 transition-colors inline-flex items-center gap-1 ${
      isActive
        ? 'bg-indigo-500/10 text-indigo-400 font-medium border border-indigo-500/30'
        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/75 dark:bg-[#09090b]/75 backdrop-blur-md">
      <div className="flex h-14 w-full items-center justify-between px-4 sm:px-8 lg:px-12">
        <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight shrink-0">
          <img
            src="/logo.png"
            alt="Kodexi logo"
            className="h-8 w-8 object-contain drop-shadow-[0_2px_8px_rgba(212,175,55,0.28)]"
          />
          <span>Kodexi</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <NavLink
            to="/store"
            onMouseEnter={() => productService.prefetchPublic('SOURCE_CODE')}
            className={navClass}
          >
            Source Code
          </NavLink>
          <NavLink
            to="/games"
            onMouseEnter={() => productService.prefetchPublic('GAME')}
            className={navClass}
          >
            <Gamepad2 className="h-4 w-4 text-violet-400" />
            Game Store
          </NavLink>
          <NavLink to="/tools" className={navClass}>
            Web Tools
          </NavLink>
          <NavLink
            to="/blog"
            onMouseEnter={() => postService.prefetchPublic()}
            className={navClass}
          >
            Tech Blog
          </NavLink>
          <NavLink
            to="/deals"
            onMouseEnter={() => affiliateService.prefetchPublic()}
            className={navClass}
          >
            Ưu đãi
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          {/* Tạm ẩn nút Nhận Job Zalo */}

          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'ADMIN' ? (
                <Link
                  to="/admin"
                  onMouseEnter={() => {
                    productService.prefetchAdmin('SOURCE_CODE');
                    productService.prefetchAdmin('GAME');
                    postService.prefetchAdmin();
                    affiliateService.prefetchAdmin();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-3 py-1.5 text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Dashboard
                </Link>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 text-xs">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name || user.email}
                      className="h-5 w-5 rounded-full object-cover"
                    />
                  ) : (
                    <UserIcon className="h-3.5 w-3.5 text-zinc-400" />
                  )}
                  <span className="max-w-[120px] truncate font-medium">
                    {user.name || user.email}
                  </span>
                </div>
              )}
              <button
                onClick={logout}
                title="Đăng xuất"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-red-400 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              Đăng nhập
            </Link>
          )}

          <button
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Responsive nav row for mobile & narrow split-pane viewports */}
      <nav className="flex md:hidden items-center gap-2 overflow-x-auto border-t border-zinc-200/70 dark:border-zinc-800/70 px-4 py-2">
        <NavLink to="/store" className={mobileNavClass}>
          Source Code
        </NavLink>
        <NavLink to="/games" className={mobileNavClass}>
          <Gamepad2 className="h-3.5 w-3.5 text-violet-400" />
          Game Store
        </NavLink>
        <NavLink to="/tools" className={mobileNavClass}>
          Web Tools
        </NavLink>
        <NavLink to="/blog" className={mobileNavClass}>
          Tech Blog
        </NavLink>
        <NavLink to="/deals" className={mobileNavClass}>
          Ưu đãi
        </NavLink>
      </nav>

      {/* Quick Admin navigation strip when inside /admin */}
      {user?.role === 'ADMIN' && isAdminRoute && (
        <nav className="flex items-center gap-2 overflow-x-auto border-t border-zinc-200/70 dark:border-zinc-800/70 px-4 sm:px-8 lg:px-12 py-1.5 bg-zinc-100/60 dark:bg-zinc-900/40">
          <NavLink to="/admin" end className={mobileNavClass}>
            Tổng quan
          </NavLink>
          <NavLink
            to="/admin/products"
            onMouseEnter={() => productService.prefetchAdmin('SOURCE_CODE')}
            className={mobileNavClass}
          >
            Quản lý Source Code
          </NavLink>
          <NavLink
            to="/admin/games"
            onMouseEnter={() => productService.prefetchAdmin('GAME')}
            className={mobileNavClass}
          >
            Quản lý Game Store
          </NavLink>
          <NavLink
            to="/admin/posts"
            onMouseEnter={() => postService.prefetchAdmin()}
            className={mobileNavClass}
          >
            Quản lý Tech Blog
          </NavLink>
          <NavLink
            to="/admin/affiliates"
            onMouseEnter={() => affiliateService.prefetchAdmin()}
            className={mobileNavClass}
          >
            Quản lý Affiliate
          </NavLink>
        </nav>
      )}
    </header>
  );
};
