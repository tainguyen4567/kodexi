import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { productService } from '../../services/productService';
import { Product } from '../../types';
import { formatVND } from '../../utils/format';
import { AdminRowSkeleton } from '../../components/common/Skeleton';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { PackageUploadField } from '../../components/admin/PackageUploadField';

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
    <div className="space-y-6">
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        Quay lại Dashboard
      </Link>

      <h1 className="text-xl font-bold">Quản lý Source Code (Products)</h1>

      <form onSubmit={handleCreate} className="bento-card p-5 space-y-4">
        <h2 className="text-sm font-semibold">Thêm sản phẩm mới</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tên sản phẩm..."
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            placeholder="Giá (VND, 0 = miễn phí)"
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <input
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Tagline ngắn..."
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <ImageUploadField
            value={thumbnailUrl}
            onChange={setThumbnailUrl}
            folder="products"
            placeholder="URL ảnh minh họa Source Code hoặc upload"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <input
            value={techStack}
            onChange={(e) => setTechStack(e.target.value)}
            placeholder="Tech stack (cách nhau dấu phẩy)"
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <PackageUploadField
            value={packageRef}
            onChange={setPackageRef}
            folder="products"
            visibility={Number(price) > 0 ? 'private' : 'public'}
            label={
              Number(price) > 0
                ? 'File Source Code .zip (lưu Private Bucket bảo mật)'
                : 'File Source Code 0đ .zip (Public Bucket hoặc dán URL)'
            }
            placeholder={
              Number(price) > 0
                ? 'Upload file .zip lên kho Private...'
                : 'URL tải .zip hoặc bấm Upload APK/ZIP'
            }
          />
        </div>
        <textarea
          required
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mô tả chi tiết sản phẩm (tối thiểu 10 ký tự)..."
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-xs font-medium"
        >
          <Plus className="h-3.5 w-3.5" />
          Tạo sản phẩm
        </button>
      </form>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        {loading ? (
          <>
            <AdminRowSkeleton />
            <AdminRowSkeleton />
            <AdminRowSkeleton />
          </>
        ) : (
          products.map((p) => (
            <div key={p.id} className="bento-card p-4 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-sm">{p.title}</p>
                  {p.storageKey && (
                    <span className="rounded bg-amber-500/10 border border-amber-500/30 px-1.5 py-0.5 text-[10px] text-amber-400">
                      Private ZIP
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-500">
                  /{p.slug} • {formatVND(p.price)}
                </p>
              </div>
              <button
                onClick={() => handleDelete(p.id)}
                className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
