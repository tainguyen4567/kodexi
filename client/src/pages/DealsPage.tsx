import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Flame, Sparkles } from 'lucide-react';
import { affiliateService } from '../services/affiliateService';
import { AffiliateLink } from '../types';
import { SeoHead } from '../components/common/SeoHead';
import { DealCardSkeleton } from '../components/common/Skeleton';

export const DealsPage: React.FC = () => {
  const cached = affiliateService.getCachedPublic();
  const [links, setLinks] = useState<AffiliateLink[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');

  useEffect(() => {
    affiliateService
      .listPublic(setLinks)
      .then(setLinks)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(links.map((l) => l.category || 'Khác')));
    return ['Tất cả', ...cats];
  }, [links]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'Tất cả') return links;
    return links.filter((l) => (l.category || 'Khác') === selectedCategory);
  }, [links, selectedCategory]);

  return (
    <div className="space-y-6">
      <SeoHead
        title="Ưu đãi & Công cụ lập trình khuyên dùng"
        description="Tổng hợp mã giảm giá Hosting, VPS (Vultr, DigitalOcean), tên miền và công cụ AI cho lập trình viên."
        path="/deals"
      />
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold flex items-center gap-2.5">
          <Flame className="h-6 w-6 text-amber-600 dark:text-[#D4AF37]" />
          Ưu đãi &amp; Công cụ khuyên dùng
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-1">
          Tổng hợp VPS, Hosting, Domain và công cụ AI thực chiến dành cho lập trình viên (kèm ưu đãi credit).
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
              selectedCategory === cat
                ? 'border-amber-600/50 dark:border-[#D4AF37]/50 bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#F3E5AB]'
                : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <DealCardSkeleton key={idx} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bento-card p-8 text-center text-sm text-zinc-500">
          Chưa có ưu đãi nào trong danh mục này.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((item) => (
            <a
              key={item.id}
              href={affiliateService.getTrackingUrl(item.code)}
              target="_blank"
              rel="noreferrer"
              className="bento-card-hover p-5 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:text-[#F3E5AB]">
                    <Sparkles className="h-3.5 w-3.5" />
                    {item.category || 'Đề xuất'}
                  </span>
                  <ExternalLink className="h-4 w-4 text-zinc-400 group-hover:text-amber-600 dark:group-hover:text-[#F3E5AB] transition-colors" />
                </div>
                <h2 className="mt-3 font-semibold text-base group-hover:text-amber-700 dark:group-hover:text-[#F3E5AB] transition-colors">
                  {item.name}
                </h2>
                {item.description && (
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {item.description}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-zinc-200/70 dark:border-zinc-800/70 flex items-center justify-between text-xs">
                <span className="font-mono text-zinc-500">/api/go/{item.code}</span>
                <span className="font-medium text-amber-700 dark:text-[#D4AF37] group-hover:underline">
                  Nhận ưu đãi →
                </span>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};
