import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { productService } from '../services/productService';
import { Product } from '../types';
import { formatVND } from '../utils/format';
import { SeoHead } from '../components/common/SeoHead';
import { ProductCardSkeleton } from '../components/common/Skeleton';

export const StorePage: React.FC = () => {
  const cached = productService.getCachedPublic('SOURCE_CODE');
  const [products, setProducts] = useState<Product[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);

  useEffect(() => {
    productService
      .listPublic(setProducts, 'SOURCE_CODE')
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SeoHead
        title="Digital Store — Kho Source Code & Template Fullstack"
        description="Tải ngay Source Code React, TypeScript, Node.js, Prisma chuẩn Production và các Boilerplate miễn phí 0đ."
        path="/store"
      />
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold flex items-center gap-2.5">
          <Package className="h-6 w-6 text-amber-700 dark:text-[#D4AF37]" />
          Digital Store
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-1">
          Source Code thực chiến & Template miễn phí giúp bạn ra mắt sản phẩm nhanh hơn.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bento-card p-8 text-center text-sm text-zinc-500">
          Chưa có sản phẩm nào được xuất bản.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((p) => (
            <Link
              key={p.id}
              to={`/store/${p.slug}`}
              onMouseEnter={() => productService.prefetchBySlug(p.slug)}
              className="bento-card-hover overflow-hidden flex flex-col justify-between"
            >
              <div>
                {p.thumbnailUrl && (
                  <div className="h-36 sm:h-40 w-full overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900/40">
                    <img
                      src={p.thumbnailUrl}
                      alt={p.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.parentElement!.style.display = 'none';
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="p-4 pb-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-500">v{p.version}</span>
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-xs font-medium ${
                        p.price === 0
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#F3E5AB] border border-amber-500/25 dark:border-[#D4AF37]/30'
                      }`}
                    >
                      {formatVND(p.price)}
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-base font-semibold leading-snug line-clamp-1">{p.title}</h2>
                  <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    {p.tagline || p.description}
                  </p>
                </div>
              </div>
              <div className="p-4 pt-3 flex flex-wrap gap-1.5">
                {p.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-zinc-200 dark:border-zinc-800 px-2 py-0.5 text-xs text-zinc-500"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
