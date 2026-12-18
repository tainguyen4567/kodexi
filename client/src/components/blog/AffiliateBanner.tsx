import React from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import { affiliateService } from '../../services/affiliateService';

interface AffiliateBannerProps {
  code: string;
  name: string;
  description?: string | null;
  category?: string | null;
}

export const AffiliateBanner: React.FC<AffiliateBannerProps> = ({
  code,
  name,
  description,
  category,
}) => {
  return (
    <a
      href={affiliateService.getTrackingUrl(code)}
      target="_blank"
      rel="noreferrer"
      className="bento-card-hover block p-5 group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-amber-800 dark:text-[#D4AF37]">
              <Sparkles className="h-3 w-3" />
              {category || 'Partner Deal'}
            </span>
          </div>
          <h4 className="mt-2.5 font-semibold text-sm group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
            {name}
          </h4>
          {description && (
            <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
              {description}
            </p>
          )}
          <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-[#D4AF37] group-hover:underline">
            Nhận ưu đãi →
          </span>
        </div>
        <ExternalLink className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-amber-700 dark:group-hover:text-[#D4AF37] transition-colors" />
      </div>
    </a>
  );
};
