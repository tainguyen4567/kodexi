import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Cpu, FileText, Gamepad2, Package, Sparkles, Wrench } from 'lucide-react';
import { homeService } from '../services/homeService';
import { productService } from '../services/productService';
import { postService } from '../services/postService';
import { AffiliateLink, Post, Product } from '../types';
import { formatVND } from '../utils/format';
import { AffiliateBanner } from '../components/blog/AffiliateBanner';
import { SeoHead } from '../components/common/SeoHead';
import {
  AffiliateBannerSkeleton,
  PostCardSkeleton,
  ProductCardSkeleton,
} from '../components/common/Skeleton';

export const HomePage: React.FC = () => {
  const initial = homeService.getCached();
  const [products, setProducts] = useState<Product[]>(initial?.products ?? []);
  const [games, setGames] = useState<Product[]>(initial?.games ?? []);
  const [posts, setPosts] = useState<Post[]>(initial?.posts ?? []);
  const [affiliates, setAffiliates] = useState<AffiliateLink[]>(initial?.affiliates ?? []);
  const [loading, setLoading] = useState(!initial);

  useEffect(() => {
    homeService
      .getHome((fresh) => {
        setProducts(fresh.products);
        setGames(fresh.games || []);
        setPosts(fresh.posts);
        setAffiliates(fresh.affiliates);
      })
      .then((data) => {
        setProducts(data.products);
        setGames(data.games || []);
        setPosts(data.posts);
        setAffiliates(data.affiliates);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-12">
      <SeoHead
        title="Kodexi — Source Code thực chiến, 20 Dev Tools miễn phí & Tech Blog"
        description="Nền tảng cung cấp Source Code TypeScript/React/Node.js, 20 công cụ online miễn phí 100% Client-Side và bài viết kỹ thuật lập trình."
        path="/"
      />
      {/* Hero */}
      <section className="py-8 md:py-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 dark:border-zinc-800 px-3 py-1 text-xs text-zinc-500 dark:text-zinc-400 mb-5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Nền tảng Source Code, Dev Tools & Tech Blog
        </div>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight max-w-3xl">
          Xây dựng sản phẩm nhanh hơn với{' '}
          <span className="text-indigo-500 dark:text-indigo-400">Kodexi</span>
        </h1>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400 max-w-2xl text-base leading-relaxed">
          Kho Source Code thực chiến (TypeScript, React, Node.js), bộ công cụ miễn phí chạy
          100% trên trình duyệt và các bài viết kỹ thuật chuyên sâu.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/store"
            className="inline-flex items-center gap-2 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2.5 text-sm font-medium hover:opacity-90"
          >
            Khám phá Source Code
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/games"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-4 py-2.5 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
          >
            Chơi thử & Mua Game
          </Link>
          <Link
            to="/tools"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-4 py-2.5 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
          >
            Dùng Web Tools miễn phí
          </Link>
        </div>
      </section>

      {/* Bento Grid 4 trụ cột */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/store" className="bento-card-hover p-6">
          <Package className="h-6 w-6 text-indigo-400 mb-3" />
          <h3 className="font-semibold">Digital Store</h3>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Source code & Boilerplate chuẩn production, tự động giao file .zip qua VietQR và tặng code 0đ.
          </p>
        </Link>

        <Link to="/games" className="bento-card-hover p-6">
          <Gamepad2 className="h-6 w-6 text-violet-400 mb-3" />
          <h3 className="font-semibold">Game Store</h3>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Chơi thử trên web hoặc tải Demo miễn phí — sở hữu bản đầy đủ các tựa game hay do chủ tuyển chọn.
          </p>
        </Link>

        <Link to="/tools" className="bento-card-hover p-6">
          <Wrench className="h-6 w-6 text-emerald-400 mb-3" />
          <h3 className="font-semibold">Client-Side Tools</h3>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Tạo mã QR gắn logo, nén ảnh WebP, format JSON/SQL — bảo mật tuyệt đối trên trình duyệt.
          </p>
        </Link>

        <Link to="/blog" className="bento-card-hover p-6">
          <FileText className="h-6 w-6 text-amber-400 mb-3" />
          <h3 className="font-semibold">Tech Blog</h3>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Chia sẻ kinh nghiệm sửa lỗi, kiến trúc hệ thống và các công cụ tối ưu cho lập trình viên.
          </p>
        </Link>
      </section>

      {/* Featured Products */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Code2 className="h-5 w-5 text-indigo-400" />
            Source Code nổi bật
          </h2>
          <Link to="/store" className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
            Xem tất cả →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {loading && products.length === 0 ? (
            <>
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
              <ProductCardSkeleton />
            </>
          ) : (
            products.map((p) => (
              <Link
                key={p.id}
                to={`/store/${p.slug}`}
                onMouseEnter={() => productService.prefetchBySlug(p.slug)}
                className="bento-card-hover overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {p.thumbnailUrl && (
                    <div className="aspect-video w-full overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900/40">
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
                  <div className="p-5 pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-zinc-500">v{p.version}</span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          p.price === 0
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                        }`}
                      >
                        {formatVND(p.price)}
                      </span>
                    </div>
                    <h3 className="mt-3 font-semibold text-sm">{p.title}</h3>
                    <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                      {p.tagline || p.description}
                    </p>
                  </div>
                </div>
                <div className="p-5 pt-4 flex flex-wrap gap-1.5">
                  {p.techStack.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-zinc-200 dark:border-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-500"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* Featured Games */}
      {(loading || games.length > 0) && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Gamepad2 className="h-5 w-5 text-violet-400" />
              Game chơi thử & Mở bán
            </h2>
            <Link to="/games" className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
              Xem tất cả →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {loading && games.length === 0 ? (
              <>
                <PostCardSkeleton />
                <PostCardSkeleton />
                <PostCardSkeleton />
                <PostCardSkeleton />
                <PostCardSkeleton />
              </>
            ) : (
              games.map((game) => (
                <Link
                  key={game.id}
                  to={`/games/${game.slug}`}
                  onMouseEnter={() => productService.prefetchBySlug(game.slug)}
                  className="bento-card-hover overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-video w-full overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80 bg-gradient-to-br from-indigo-950/60 via-zinc-900 to-zinc-950 flex items-center justify-center">
                      {game.thumbnailUrl ? (
                        <img
                          src={game.thumbnailUrl}
                          alt={game.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Gamepad2 className="h-8 w-8 text-indigo-400/50" />
                      )}
                      <span
                        className={`absolute top-2 right-2 rounded-md px-2 py-0.5 text-[10px] font-medium backdrop-blur-md border ${
                          game.price === 0
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : 'bg-indigo-500/20 text-indigo-200 border-indigo-500/30'
                        }`}
                      >
                        {game.price === 0 ? 'Chơi thử 0đ' : formatVND(game.price)}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-sm line-clamp-1">{game.title}</h3>
                      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                        {game.tagline || game.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 pb-4 flex flex-wrap gap-1.5">
                    {game.techStack.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-zinc-200 dark:border-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-500"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      )}

      {/* Latest Posts */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Cpu className="h-5 w-5 text-amber-400" />
            Bài viết mới nhất
          </h2>
          <Link to="/blog" className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
            Đọc thêm →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {loading && posts.length === 0 ? (
            <>
              <PostCardSkeleton />
              <PostCardSkeleton />
              <PostCardSkeleton />
              <PostCardSkeleton />
              <PostCardSkeleton />
            </>
          ) : (
            posts.map((post) => (
              <Link
                key={post.id}
                to={`/blog/${post.slug}`}
                onMouseEnter={() => postService.prefetchBySlug(post.slug)}
                className="bento-card-hover overflow-hidden flex flex-col"
              >
                {post.coverImage && (
                  <div className="aspect-video w-full overflow-hidden border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900/40">
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.parentElement!.style.display = 'none';
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 flex-1">
                  <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                    <span>{post.readingTime} phút đọc</span>
                    <span>•</span>
                    <span>{post.views} lượt xem</span>
                  </div>
                  <h3 className="mt-2 font-semibold text-sm line-clamp-2">{post.title}</h3>
                  <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
                    {post.excerpt}
                  </p>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>

      {/* Native Sponsor / Recommended Stack */}
      {(loading || affiliates.length > 0) && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-400" />
              Hạ tầng & Công cụ khuyên dùng
            </h2>
            <Link to="/deals" className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
              Xem tất cả ưu đãi →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {loading && affiliates.length === 0 ? (
              <>
                <AffiliateBannerSkeleton />
                <AffiliateBannerSkeleton />
                <AffiliateBannerSkeleton />
              </>
            ) : (
              affiliates.map((aff) => (
                <AffiliateBanner
                  key={aff.id}
                  code={aff.code}
                  name={aff.name}
                  description={aff.description}
                  category={aff.category}
                />
              ))
            )}
          </div>
        </section>
      )}
    </div>
  );
};
