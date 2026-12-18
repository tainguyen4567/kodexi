import React from 'react';
import { Link } from 'react-router-dom';

export interface AuthFeatureItem {
  icon: React.ReactNode;
  title: string;
  description: string;
  tone?: 'gold' | 'emerald';
}

export interface AuthStatItem {
  value: string;
  label: string;
  tone?: 'gold' | 'emerald' | 'default';
}

interface AuthSplitShellProps {
  badge: string;
  titlePrefix: string;
  titleAccent: string;
  subtitle: string;
  features: AuthFeatureItem[];
  stats: AuthStatItem[];
  activeTab: 'login' | 'register' | 'forgot' | 'verify';
  children: React.ReactNode;
}

export const AuthSplitShell: React.FC<AuthSplitShellProps> = ({
  badge,
  titlePrefix,
  titleAccent,
  subtitle,
  features,
  stats,
  activeTab,
  children,
}) => {
  const pillLink = (
    to: string,
    label: string,
    isActive: boolean
  ) => (
    <Link
      to={to}
      className={`rounded-full px-3 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
        isActive
          ? 'bg-zinc-900 text-white dark:bg-[#D4AF37] dark:text-[#09090D] font-semibold'
          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <div className="mx-auto w-full max-w-5xl py-2 sm:py-6 space-y-6">
      {/* Auth quick switcher bar */}
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-1 rounded-full border border-zinc-200 dark:border-white/[0.1] bg-white/80 dark:bg-[#111118]/85 p-1 backdrop-blur-md shadow-sm">
          {pillLink('/login', 'Đăng nhập', activeTab === 'login')}
          {pillLink('/register', 'Đăng ký', activeTab === 'register')}
          {pillLink(
            '/forgot-password',
            activeTab === 'verify' ? 'Xác nhận OTP' : 'Quên mật khẩu',
            activeTab === 'forgot' || activeTab === 'verify'
          )}
          <Link
            to="/privacy"
            className="hidden sm:inline-flex rounded-full px-3 py-1 text-[11px] font-medium text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
          >
            Bảo mật
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center w-full">
        {/* Left Luxury Editorial Panel */}
        <div className="lg:col-span-6 space-y-5 order-2 lg:order-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-3 py-1 text-[10px] font-mono uppercase tracking-[0.14em] text-amber-800 dark:text-[#F3E5AB]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            {badge}
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold tracking-tight leading-[1.12] text-zinc-900 dark:text-[#F5F2EA]">
            {titlePrefix}{' '}
            <span className="italic gold-gradient-text">{titleAccent}</span>
          </h1>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-lg">
            {subtitle}
          </p>

          <div className="space-y-3 pt-1">
            {features.map((feat) => (
              <div
                key={feat.title}
                className="bento-card p-3.5 sm:p-4 flex items-start gap-3.5"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                    feat.tone === 'emerald'
                      ? 'border-emerald-600/25 dark:border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                      : 'border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 text-amber-700 dark:text-[#D4AF37]'
                  }`}
                >
                  {feat.icon}
                </div>
                <div className="min-w-0">
                  <h2 className="text-xs sm:text-sm font-semibold text-zinc-900 dark:text-[#F5F2EA]">
                    {feat.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-zinc-200 dark:border-white/[0.07] flex flex-wrap items-center gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-1.5 text-xs">
                <span
                  className={`font-mono font-semibold text-sm ${
                    stat.tone === 'emerald'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : stat.tone === 'gold'
                        ? 'text-amber-700 dark:text-[#F3E5AB]'
                        : 'text-zinc-900 dark:text-zinc-100'
                  }`}
                >
                  {stat.value}
                </span>
                <span className="text-zinc-600 dark:text-zinc-400">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Form Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end order-1 lg:order-2">
          <div className="w-full max-w-[440px] bento-card p-6 sm:p-7 space-y-5 border-amber-600/20 dark:border-[#D4AF37]/20 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.28)] dark:shadow-[0_24px_70px_-24px_rgba(0,0,0,0.8)]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
