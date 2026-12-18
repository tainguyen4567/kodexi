import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface AdminShellProps {
  pathLabel: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  showBackToDashboard?: boolean;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const AdminShell: React.FC<AdminShellProps> = ({
  pathLabel,
  title,
  subtitle,
  icon,
  showBackToDashboard = true,
  actions,
  children,
}) => {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        {showBackToDashboard && (
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-[#F3E5AB] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại Dashboard
          </Link>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono text-amber-700 dark:text-[#D4AF37]">
              {pathLabel} · Executive Atelier
            </p>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold flex items-center gap-2.5 mt-0.5 text-zinc-900 dark:text-[#F5F2EA]">
              {icon}
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">{subtitle}</p>
            )}
          </div>

          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
      </div>

      {children}
    </div>
  );
};
