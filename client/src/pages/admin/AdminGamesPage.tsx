import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Coins,
  ExternalLink,
  Eye,
  EyeOff,
  Gamepad2,
  Gift,
  Plus,
  Trash2,
} from 'lucide-react';
import { productService } from '../../services/productService';
import { Product } from '../../types';
import { formatVND } from '../../utils/format';
import { AdminRowSkeleton } from '../../components/common/Skeleton';
import { ImageUploadField } from '../../components/admin/ImageUploadField';
import { PackageUploadField } from '../../components/admin/PackageUploadField';

export const AdminGamesPage: React.FC = () => {
  const cached = productService.getCachedAdmin('GAME');
  const [games, setGames] = useState<Product[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);

  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [fullPackageRef, setFullPackageRef] = useState('');
  const [techStack, setTechStack] = useState('Unity, WebGL, Android APK, Indie');
  const [featuresText, setFeaturesText] = useState('');
  const [description, setDescription] = useState('');
  const [mode, setMode] = useState<'free' | 'paid'>('free');
  const [price, setPrice] = useState(49000);
  const [originalPrice, setOriginalPrice] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [draftPrice, setDraftPrice] = useState<number>(49000);
  const [draftOriginalPrice, setDraftOriginalPrice] = useState<string>('');

  const load = () =>
    productService
      .listAdmin(setGames, 'GAME')
      .then(setGames)
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const finalPrice = mode === 'free' ? 0 : Math.max(0, Number(price) || 0);
      const parsedOrig = originalPrice.trim() ? Number(originalPrice) : null;
      const trimmedFull = fullPackageRef.trim();
      const isPrivateKey = trimmedFull.startsWith('supabase://');

      await productService.create({
        title,
        category: 'GAME',
        tagline,
        description,
        price: finalPrice,
        originalPrice: finalPrice > 0 && parsedOrig ? parsedOrig : null,
        thumbnailUrl: thumbnailUrl.trim() || null,
        previewUrl: previewUrl.trim() || null,
        demoUrl: demoUrl.trim() || null,
        downloadUrl: !isPrivateKey && trimmedFull ? trimmedFull : null,
        storageKey: isPrivateKey ? trimmedFull : null,
        techStack: techStack.split(',').map((s) => s.trim()).filter(Boolean),
        features: featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
        isPublished: true,
      });
      setTitle('');
      setTagline('');
      setThumbnailUrl('');
      setPreviewUrl('');
      setDemoUrl('');
      setFullPackageRef('');
      setFeaturesText('');
      setDescription('');
      setOriginalPrice('');
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetFree = async (game: Product) => {
    await productService.updatePricing(game.id, { price: 0, originalPrice: null });
    setEditingPriceId(null);
    load();
  };

  const startSetPaid = (game: Product) => {
    setEditingPriceId(game.id);
    setDraftPrice(game.price > 0 ? game.price : 49000);
    setDraftOriginalPrice(game.originalPrice ? String(game.originalPrice) : '');
  };

  const handleSavePaid = async (gameId: string) => {
    const nextPrice = Math.max(1000, Number(draftPrice) || 49000);
    const nextOrig = draftOriginalPrice.trim() ? Number(draftOriginalPrice) : null;
    await productService.updatePricing(gameId, {
      price: nextPrice,
      originalPrice: nextOrig && nextOrig > nextPrice ? nextOrig : null,
    });
    setEditingPriceId(null);
    load();
  };

  const handleTogglePublish = async (game: Product) => {
    await productService.updatePricing(game.id, { isPublished: !game.isPublished });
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

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Gamepad2 className="h-5 w-5 text-indigo-400" />
          Quản lý Game Store (Chơi thử & Set bán)
        </h1>
        <Link
          to="/games"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:underline"
        >
          Xem trang Game Store
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Add Game Form */}
      <form onSubmit={handleCreate} className="bento-card p-5 space-y-4">
        <h2 className="text-sm font-semibold">Thêm tựa Game mới</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Tên game (vd: Neon Dungeon Survivor)..."
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <input
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Mô tả ngắn (tagline)..."
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <ImageUploadField
            value={thumbnailUrl}
            onChange={setThumbnailUrl}
            folder="games"
            placeholder="URL ảnh bìa Game (https://...) hoặc upload"
          />
          <input
            type="url"
            value={previewUrl}
            onChange={(e) => setPreviewUrl(e.target.value)}
            placeholder="Link chơi thử Web / HTML5 / WebGL (https://...)"
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <PackageUploadField
            value={demoUrl}
            onChange={setDemoUrl}
            folder="games"
            visibility="public"
            label="Bản Demo chơi thử miễn phí (Public Bucket)"
            placeholder="URL tải Demo .apk/.zip hoặc upload"
          />
          <PackageUploadField
            value={fullPackageRef}
            onChange={setFullPackageRef}
            folder="games"
            visibility={mode === 'paid' ? 'private' : 'public'}
            label={
              mode === 'paid'
                ? 'Bản Full bán (lưu Private Bucket bảo mật)'
                : 'Bản Full miễn phí 0đ (Public Bucket)'
            }
            placeholder={
              mode === 'paid'
                ? 'Upload file .apk/.zip bản Full lên Private...'
                : 'URL tải bản 0đ hoặc bấm Upload APK/ZIP'
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <input
            value={techStack}
            onChange={(e) => setTechStack(e.target.value)}
            placeholder="Thể loại / Engine (cách nhau dấu phẩy)"
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('free')}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium ${
                mode === 'free'
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
              }`}
            >
              Chơi thử / 0đ
            </button>
            <button
              type="button"
              onClick={() => setMode('paid')}
              className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium ${
                mode === 'paid'
                  ? 'border-indigo-500 bg-indigo-500/10 text-indigo-400'
                  : 'border-zinc-200 dark:border-zinc-800 text-zinc-500'
              }`}
            >
              Set bán ngay
            </button>
          </div>

          {mode === 'paid' && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1000}
                step={1000}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                placeholder="Giá bán (VND)"
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={0}
                step={1000}
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="Giá gốc (tuỳ chọn)"
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả cốt truyện, gameplay, cấu hình (tối thiểu 10 ký tự)..."
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <textarea
            rows={3}
            value={featuresText}
            onChange={(e) => setFeaturesText(e.target.value)}
            placeholder="Tính năng nổi bật (mỗi dòng 1 ý)..."
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-xs font-medium disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" />
          {submitting ? 'Đang lưu...' : 'Thêm Game vào Store'}
        </button>
      </form>

      {/* Games List with Quick Set-for-Sale / Free Toggle */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
        {loading ? (
          <>
            <AdminRowSkeleton withThumb />
            <AdminRowSkeleton withThumb />
            <AdminRowSkeleton withThumb />
          </>
        ) : (
          games.map((game) => {
            const isFree = game.price === 0;
            const isEditingPrice = editingPriceId === game.id;

            return (
              <div key={game.id} className="bento-card p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {game.thumbnailUrl && (
                      <img
                        src={game.thumbnailUrl}
                        alt={game.title}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="h-12 w-20 rounded-md object-cover border border-zinc-200 dark:border-zinc-800 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-sm truncate">{game.title}</p>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-medium border ${
                            isFree
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                              : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                          }`}
                        >
                          {isFree ? 'Chơi thử 0đ' : formatVND(game.price)}
                        </span>
                        {game.storageKey && (
                          <span className="rounded px-1.5 py-0.5 text-[10px] font-medium border bg-amber-500/10 border-amber-500/30 text-amber-400">
                            Private File
                          </span>
                        )}
                        {!game.isPublished && (
                          <span className="rounded px-1.5 py-0.5 text-[10px] font-medium border bg-zinc-500/10 border-zinc-500/30 text-zinc-400">
                            Đang ẩn
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 truncate mt-0.5">
                        /games/{game.slug} • {game.downloadCount} lượt tải/chơi
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {isFree ? (
                      <button
                        type="button"
                        onClick={() => startSetPaid(game)}
                        className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1.5 text-xs font-medium text-indigo-400 hover:bg-indigo-500/20"
                      >
                        <Coins className="h-3.5 w-3.5" />
                        Set bán
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startSetPaid(game)}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-500/30 px-2.5 py-1.5 text-xs text-indigo-400 hover:bg-indigo-500/10"
                        >
                          Đổi giá
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetFree(game)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-400 hover:bg-emerald-500/20"
                        >
                          <Gift className="h-3.5 w-3.5" />
                          Cho chơi thử 0đ
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => handleTogglePublish(game)}
                      title={game.isPublished ? 'Ẩn game' : 'Hiện game'}
                      className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-2 text-zinc-400 hover:text-amber-400"
                    >
                      {game.isPublished ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>

                    <Link
                      to={`/games/${game.slug}`}
                      target="_blank"
                      className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-2 text-zinc-400 hover:text-indigo-400"
                      title="Xem trang Game"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(game.id)}
                      className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
                      title="Xóa game"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {isEditingPrice && (
                  <div className="pt-2 border-t border-zinc-200/80 dark:border-zinc-800/80 flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={1000}
                      step={1000}
                      value={draftPrice}
                      onChange={(e) => setDraftPrice(Number(e.target.value))}
                      placeholder="Giá bán VND"
                      className="w-36 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={draftOriginalPrice}
                      onChange={(e) => setDraftOriginalPrice(e.target.value)}
                      placeholder="Giá gốc (tuỳ chọn)"
                      className="w-36 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleSavePaid(game.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-1.5 text-xs font-medium"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Lưu giá bán
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPriceId(null)}
                      className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs text-zinc-500"
                    >
                      Hủy
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
