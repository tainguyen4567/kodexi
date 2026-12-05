import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Link2, LogOut, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { productService } from '../../services/productService';
import { postService } from '../../services/postService';
import { affiliateService } from '../../services/affiliateService';

export const AdminDashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const [counts, setCounts] = useState({ products: 0, posts: 0, affiliates: 0, clicks: 0 });

  useEffect(() => {
    Promise.all([
      productService.listAdmin(),
      postService.listAdmin(),
      affiliateService.listAdmin(),
    ])
      .then(([prods, posts, affs]) => {
        const clicks = affs.reduce((sum, a) => sum + a.clicks, 0);
        setCounts({
          products: prods.length,
          posts: posts.length,
          affiliates: affs.length,
          clicks,
        });
      })
      .catch(() => {});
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link to="/admin/products" className="bento-card-hover p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">Sản phẩm Store</span>
            <Package className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold mt-2">{counts.products}</div>
          <p className="text-xs text-indigo-400 mt-2">Quản lý Source Code →</p>
        </Link>

        <Link to="/admin/posts" className="bento-card-hover p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">Bài viết Tech Blog</span>
            <FileText className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold mt-2">{counts.posts}</div>
          <p className="text-xs text-amber-400 mt-2">Quản lý Bài viết →</p>
        </Link>

        <Link to="/admin/affiliates" className="bento-card-hover p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">Affiliate ({counts.clicks} clicks)</span>
            <Link2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold mt-2">{counts.affiliates}</div>
          <p className="text-xs text-emerald-400 mt-2">Quản lý Link /api/go →</p>
        </Link>
      </div>
    </div>
  );
};
