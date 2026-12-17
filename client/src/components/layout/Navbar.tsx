import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Moon, Sun, ShieldCheck, LogIn, LogOut, User as UserIcon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../services/productService';
import { postService } from '../../services/postService';
import { affiliateService } from '../../services/affiliateService';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm transition-colors ${
      isActive
        ? 'text-zinc-900 dark:text-white font-medium'
        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/75 dark:bg-[#09090b]/75 backdrop-blur-md">
      <div className="flex h-14 w-full items-center justify-between px-4 sm:px-8 lg:px-12">
        <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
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
    </header>
  );
};
