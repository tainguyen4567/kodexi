import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Gamepad2, Play, Tag } from 'lucide-react';
import { productService } from '../services/productService';
import { Product } from '../types';
import { formatVND } from '../utils/format';
import { SeoHead } from '../components/common/SeoHead';
import { PostCardSkeleton } from '../components/common/Skeleton';

type GameFilter = 'all' | 'free' | 'paid';

export const GamesPage: React.FC = () => {
  const cached = productService.getCachedPublic('GAME');
  const [games, setGames] = useState<Product[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);
  const [filter, setFilter] = useState<GameFilter>('all');

  useEffect(() => {
    productService
      .listPublic(setGames, 'GAME')
      .then(setGames)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredGames = useMemo(() => {
    if (filter === 'free') return games.filter((g) => g.price === 0);
    if (filter === 'paid') return games.filter((g) => g.price > 0);
    return games;
  }, [games, filter]);

  return (
    <div className="space-y-6">
      <SeoHead
        title="Game Store — Chơi thử miễn phí & Mua Game bản quyền"
        description="Kho game Indie, WebGL/HTML5 chơi thử trực tiếp trên trình duyệt, tải bản Demo miễn phí hoặc mua bản đầy đủ tại Kodexi."
        path="/games"
      />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold flex items-center gap-2.5">
            <Gamepad2 className="h-6 w-6 text-violet-600 dark:text-violet-400" />
            Game Store
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-1">
            Chơi thử trực tiếp hoặc tải Demo miễn phí — các tựa game nổi bật được mở bán bản đầy đủ.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `Tất cả (${games.length})` },
              { id: 'free', label: 'Chơi thử & Miễn phí 0đ' },
              { id: 'paid', label: 'Game đang bán' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                filter === tab.id
                  ? 'border-amber-600/50 dark:border-[#D4AF37]/50 bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#F3E5AB]'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <PostCardSkeleton key={idx} />
          ))}
        </div>
      ) : filteredGames.length === 0 ? (
        <div className="bento-card p-10 text-center text-sm text-zinc-500">
          Chưa có game nào trong mục này.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredGames.map((game) => {
            const hasDemo = Boolean(game.previewUrl || game.demoUrl);
            return (
              <Link
                key={game.id}
                to={`/games/${game.slug}`}
                onMouseEnter={() => productService.prefetchBySlug(game.slug)}
                className="bento-card-hover overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="relative h-36 sm:h-40 w-full overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80 bg-gradient-to-br from-indigo-950/60 via-zinc-900 to-zinc-950 flex items-center justify-center">
                    {game.thumbnailUrl ? (
                      <img
                        src={game.thumbnailUrl}
                        alt={game.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <Gamepad2 className="h-10 w-10 text-indigo-400/50" />
                    )}

                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-xs font-medium backdrop-blur-md border ${
                          game.price === 0
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : 'bg-indigo-500/20 text-indigo-200 border-indigo-500/30'
                        }`}
                      >
                        {game.price === 0 ? 'Chơi thử 0đ' : formatVND(game.price)}
                      </span>
                    </div>

                    {game.price > 0 && hasDemo && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-black/60 backdrop-blur-md border border-white/15 px-2 py-0.5 text-[11px] text-amber-300">
                        <Play className="h-3 w-3" />
                        Có bản thử
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span className="font-mono">v{game.version}</span>
                      <span className="inline-flex items-center gap-1">
                        <Download className="h-3.5 w-3.5" />
                        {game.downloadCount} lượt tải/chơi
                      </span>
                    </div>
                    <h2 className="mt-2 font-semibold text-base line-clamp-1 group-hover:text-amber-600 dark:group-hover:text-[#F3E5AB] transition-colors">
                      {game.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      {game.tagline || game.description}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 flex flex-wrap gap-1.5">
                  {game.techStack.slice(0, 4).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded border border-zinc-200 dark:border-zinc-800 px-2 py-0.5 text-xs text-zinc-500"
                    >
                      <Tag className="h-3 w-3" />
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};
