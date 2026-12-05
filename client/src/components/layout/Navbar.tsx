import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Code2, Moon, Sun, ShieldCheck, MessageCircle } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const zaloUrl = import.meta.env.VITE_ZALO_URL || 'https://zalo.me/0772141046';

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm transition-colors ${
      isActive
        ? 'text-zinc-900 dark:text-white font-medium'
        : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/75 dark:bg-[#09090b]/75 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
            <Code2 className="h-4 w-4" />
          </div>
          <span>Kodexi</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <NavLink to="/store" className={navClass}>
            Source Code
          </NavLink>
          <NavLink to="/tools" className={navClass}>
            Web Tools
          </NavLink>
          <NavLink to="/blog" className={navClass}>
            Tech Blog
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={zaloUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors"
          >
            <MessageCircle className="h-3.5 w-3.5 text-blue-500" />
            Nhận Job Zalo
          </a>

          {user?.role === 'ADMIN' ? (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-3 py-1.5 text-xs font-medium"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          ) : (
            <Link
              to="/admin/login"
              className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
            >
              Admin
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
