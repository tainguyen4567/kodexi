import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Package, Plus, Trash2 } from 'lucide-react';
import { productService } from '../../services/productService';
import { Product } from '../../types';
import { formatVND } from '../../utils/format';
import { AdminRowSkeleton } from '../../components/common/Skeleton';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { PackageUploadField } from '../../components/admin/PackageUploadField';
import { AdminShell } from '../../components/admin/AdminShell';

export const AdminProductsPage: React.FC = () => {
  const cached = productService.getCachedAdmin('SOURCE_CODE');
  const [products, setProducts] = useState<Product[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [packageRef, setPackageRef] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [techStack, setTechStack] = useState('React, TypeScript, Node.js');

  const load = () =>
    productService
      .listAdmin(setProducts, 'SOURCE_CODE')
      .then(setProducts)
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(price) || 0;
    const trimmedPkg = packageRef.trim();
    const isPrivateKey = trimmedPkg.startsWith('supabase://');

    await productService.create({
      title,
      category: 'SOURCE_CODE',
      tagline,
      thumbnailUrl: thumbnailUrl.trim() || null,
      downloadUrl: !isPrivateKey && trimmedPkg ? trimmedPkg : null,
      storageKey: isPrivateKey ? trimmedPkg : null,
      description,
      price: numericPrice,
      techStack: techStack.split(',').map((s) => s.trim()).filter(Boolean),
      isPublished: true,
    });
    setTitle('');
    setTagline('');
    setThumbnailUrl('');
    setPackageRef('');
    setDescription('');
    setPrice(0);
    load();
  };

  const handleDelete = async (id: string) => {
    await productService.remove(id);
    load();
  };

  return (
    <AdminShell
      pathLabel="/admin/products"
      title="Quản lý Source Code (Products)"
      subtitle="Đăng tải Source Code chuẩn Production, gắn ảnh minh họa và file ZIP bảo mật."
      icon={<Package className="h-6 w-6 text-amber-700 dark:text-[#D4AF37]" />}
      actions={
        <Link
          to="/store"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-amber-700 dark:text-[#D4AF37] hover:underline"
        >
          Xem trang Digital Store
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <form onSubmit={handleCreate} className="bento-card p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-[#F5F2EA]">
          Thêm sản phẩm mới
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="admin-label">Tên sản phẩm</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tên sản phẩm..."
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Giá bán (VND, 0 = Miễn phí)</label>
            <input
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              placeholder="0"
              className="admin-input font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div>
            <label className="admin-label">Tagline ngắn</label>
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Tagline ngắn..."
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Ảnh minh họa Source Code</label>
            <ImageUploadField
              value={thumbnailUrl}
              onChange={setThumbnailUrl}
              folder="products"
              placeholder="URL ảnh minh họa Source Code hoặc upload"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div>
            <label className="admin-label">Công nghệ (Tech Stack)</label>
            <input
              value={techStack}
              onChange={(e) => setTechStack(e.target.value)}
              placeholder="React, TypeScript, Node.js"
              className="admin-input"
            />
          </div>
          <div>
            <PackageUploadField
              value={packageRef}
              onChange={setPackageRef}
              folder="products"
              visibility={Number(price) > 0 ? 'private' : 'public'}
              label={
                Number(price) > 0
                  ? 'File Source Code .zip (Private Bucket)'
                  : 'File Source Code 0đ .zip (Public Bucket)'
              }
              placeholder={
                Number(price) > 0
                  ? 'Upload file .zip lên kho Private...'
                  : 'URL tải .zip hoặc bấm Upload APK/ZIP'
              }
            />
          </div>
        </div>

        <div>
          <label className="admin-label">Mô tả chi tiết sản phẩm</label>
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả chi tiết sản phẩm (tối thiểu 10 ký tự)..."
            className="admin-input"
          />
        </div>

        <button
          type="submit"
          className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          Tạo sản phẩm
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {loading ? (
          <>
            <AdminRowSkeleton withThumb />
            <AdminRowSkeleton withThumb />
            <AdminRowSkeleton withThumb />
          </>
        ) : (
          products.map((p) => (
            <div key={p.id} className="bento-card p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                {p.thumbnailUrl ? (
                  <img
                    src={p.thumbnailUrl}
                    alt={p.title}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="h-12 w-16 rounded-lg object-cover border border-zinc-200 dark:border-white/[0.08] shrink-0"
                  />
                ) : (
                  <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-100 dark:bg-[#0B0B11]">
                    <Package className="h-4 w-4 text-amber-700 dark:text-[#D4AF37]" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-sm truncate">{p.title}</p>
                    {p.storageKey && (
                      <span className="rounded bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                        Private ZIP
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-mono text-zinc-500 truncate mt-0.5">
                    /{p.slug} · {formatVND(p.price)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(p.id)}
                title="Xóa sản phẩm"
                className="rounded-lg border border-red-500/30 p-2 text-red-500 dark:text-red-400 hover:bg-red-500/10 shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
};
