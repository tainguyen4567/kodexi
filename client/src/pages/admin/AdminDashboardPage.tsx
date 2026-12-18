import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Gamepad2, Link2, LogOut, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../services/productService';
import { postService } from '../../services/postService';
import { affiliateService } from '../../services/affiliateService';
import { AdminKpiSkeleton } from '../../components/common/Skeleton';

export const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const cachedProds = productService.getCachedAdmin('SOURCE_CODE');
  const cachedGames = productService.getCachedAdmin('GAME');
  const cachedPosts = postService.getCachedAdmin();
  const cachedAffs = affiliateService.getCachedAdmin();
  const hasAllCached = Boolean(cachedProds && cachedGames && cachedPosts && cachedAffs);

  const [counts, setCounts] = useState(() => ({
    products: cachedProds?.length ?? 0,
    games: cachedGames?.length ?? 0,
    paidGames: cachedGames ? cachedGames.filter((g) => g.price > 0).length : 0,
    posts: cachedPosts?.length ?? 0,
    affiliates: cachedAffs?.length ?? 0,
    clicks: cachedAffs ? cachedAffs.reduce((sum, a) => sum + a.clicks, 0) : 0,
  }));
  const [loading, setLoading] = useState(!hasAllCached);

  useEffect(() => {
    Promise.all([
      productService.listAdmin(
        (prods) => setCounts((prev) => ({ ...prev, products: prods.length })),
        'SOURCE_CODE'
      ),
      productService.listAdmin(
        (games) =>
          setCounts((prev) => ({
            ...prev,
            games: games.length,
            paidGames: games.filter((g) => g.price > 0).length,
          })),
        'GAME'
      ),
      postService.listAdmin((posts) =>
        setCounts((prev) => ({ ...prev, posts: posts.length }))
      ),
      affiliateService.listAdmin((affs) =>
        setCounts((prev) => ({
          ...prev,
          affiliates: affs.length,
          clicks: affs.reduce((sum, a) => sum + a.clicks, 0),
        }))
      ),
    ])
      .then(([prods, games, posts, affs]) => {
        const clicks = affs.reduce((sum, a) => sum + a.clicks, 0);
        setCounts({
          products: prods.length,
          games: games.length,
          paidGames: games.filter((g) => g.price > 0).length,
          posts: posts.length,
          affiliates: affs.length,
          clicks,
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Kodexi Admin</h1>
          <p className="text-xs text-zinc-500 mt-1">Xin chào, {user?.email}</p>
        </div>
        <button
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs text-zinc-500 hover:text-red-400"
        >
          <LogOut className="h-3.5 w-3.5" />
          Đăng xuất
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <AdminKpiSkeleton />
          <AdminKpiSkeleton />
          <AdminKpiSkeleton />
          <AdminKpiSkeleton />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/admin/products"
            onMouseEnter={() => productService.prefetchAdmin('SOURCE_CODE')}
            className="bento-card-hover p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">Sản phẩm Store</span>
              <Package className="h-4 w-4 text-indigo-400" />
            </div>
            <div className="text-2xl font-bold mt-2">{counts.products}</div>
            <p className="text-xs text-indigo-400 mt-2">Quản lý Source Code →</p>
          </Link>

          <Link
            to="/admin/games"
            onMouseEnter={() => productService.prefetchAdmin('GAME')}
            className="bento-card-hover p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">
                Game Store ({counts.paidGames} đang bán)
              </span>
              <Gamepad2 className="h-4 w-4 text-violet-400" />
            </div>
            <div className="text-2xl font-bold mt-2">{counts.games}</div>
            <p className="text-xs text-violet-400 mt-2">Quản lý & Set giá Game →</p>
          </Link>

          <Link
            to="/admin/posts"
            onMouseEnter={() => postService.prefetchAdmin()}
            className="bento-card-hover p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">Bài viết Tech Blog</span>
              <FileText className="h-4 w-4 text-amber-400" />
            </div>
            <div className="text-2xl font-bold mt-2">{counts.posts}</div>
            <p className="text-xs text-amber-400 mt-2">Quản lý Bài viết →</p>
          </Link>

          <Link
            to="/admin/affiliates"
            onMouseEnter={() => affiliateService.prefetchAdmin()}
            className="bento-card-hover p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-zinc-500">Affiliate ({counts.clicks} clicks)</span>
              <Link2 className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-bold mt-2">{counts.affiliates}</div>
            <p className="text-xs text-emerald-400 mt-2">Quản lý Link /api/go →</p>
          </Link>
        </div>
      )}
    </div>
  );
};
