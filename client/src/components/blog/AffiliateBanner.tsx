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
      className="bento-card-hover block p-4 group"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-400">
              <Sparkles className="h-3 w-3" />
              {category || 'Đề xuất'}
            </span>
          </div>
          <h4 className="mt-2 font-medium text-sm group-hover:text-indigo-400 transition-colors">
            {name}
          </h4>
          {description && (
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
              {description}
            </p>
          )}
        </div>
        <ExternalLink className="h-4 w-4 shrink-0 text-zinc-400 group-hover:text-indigo-400 transition-colors" />
      </div>
    </a>
  );
};
