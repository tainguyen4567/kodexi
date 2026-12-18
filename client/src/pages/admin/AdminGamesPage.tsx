import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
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
import { AdminShell } from '../../components/admin/AdminShell';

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
    <AdminShell
      pathLabel="/admin/games"
      title="Quản lý Game Store (Chơi thử & Set bán)"
      subtitle="Đăng tải game HTML5/WebGL chơi thử trực tiếp, upload APK/ZIP Demo và thiết lập giá bán."
      icon={<Gamepad2 className="h-6 w-6 text-violet-600 dark:text-violet-400" />}
      actions={
        <Link
          to="/games"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-amber-700 dark:text-[#D4AF37] hover:underline"
        >
          Xem trang Game Store
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      }
    >
      {/* Add Game Form */}
      <form onSubmit={handleCreate} className="bento-card p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-[#F5F2EA]">
          Thêm tựa Game mới
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="admin-label">Tên game</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tên game (vd: Neon Dungeon Survivor)..."
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Mô tả ngắn (tagline)</label>
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Mô tả ngắn (tagline)..."
              className="admin-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div>
            <label className="admin-label">Ảnh bìa Game</label>
            <ImageUploadField
              value={thumbnailUrl}
              onChange={setThumbnailUrl}
              folder="games"
              placeholder="URL ảnh bìa Game (https://...) hoặc upload"
            />
          </div>
          <div>
            <label className="admin-label">Link chơi thử Web / HTML5 / WebGL</label>
            <input
              type="url"
              value={previewUrl}
              onChange={(e) => setPreviewUrl(e.target.value)}
              placeholder="Link chơi thử Web / HTML5 / WebGL (https://...)"
              className="admin-input"
            />
          </div>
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
                ? 'Bản Full bán (Private Bucket bảo mật)'
                : 'Bản Full miễn phí 0đ (Public Bucket)'
            }
            placeholder={
              mode === 'paid'
                ? 'Upload file .apk/.zip bản Full lên Private...'
                : 'URL tải bản 0đ hoặc bấm Upload APK/ZIP'
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="admin-label">Thể loại &amp; Nền tảng</label>
            <input
              value={techStack}
              onChange={(e) => setTechStack(e.target.value)}
              placeholder="Unity, WebGL, Android APK, Indie"
              className="admin-input"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('free')}
              className={`flex-1 rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                mode === 'free'
                  ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : 'border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] text-zinc-500'
              }`}
            >
              Chơi thử / 0đ
            </button>
            <button
              type="button"
              onClick={() => setMode('paid')}
              className={`flex-1 rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-medium transition-colors ${
                mode === 'paid'
                  ? 'border-amber-600/60 dark:border-[#D4AF37]/60 bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-800 dark:text-[#F3E5AB]'
                  : 'border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] text-zinc-500'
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
                className="admin-input font-mono"
              />
              <input
                type="number"
                min={0}
                step={1000}
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="Giá gốc (tuỳ chọn)"
                className="admin-input font-mono"
              />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="admin-label">Cốt truyện &amp; Cấu hình</label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả cốt truyện, gameplay, cấu hình (tối thiểu 10 ký tự)..."
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Tính năng nổi bật</label>
            <textarea
              rows={3}
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              placeholder="Tính năng nổi bật (mỗi dòng 1 ý)..."
              className="admin-input"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          {submitting ? 'Đang lưu...' : 'Thêm Game vào Store'}
        </button>
      </form>

      {/* Games List with Quick Set-for-Sale / Free Toggle */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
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
                    {game.thumbnailUrl ? (
                      <img
                        src={game.thumbnailUrl}
                        alt={game.title}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="h-12 w-20 rounded-lg object-cover border border-zinc-200 dark:border-white/[0.08] shrink-0"
                      />
                    ) : (
                      <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-white/[0.08] bg-zinc-100 dark:bg-[#0B0B11]">
                        <Gamepad2 className="h-5 w-5 text-violet-500" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-sm truncate">{game.title}</p>
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-medium border ${
                            isFree
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400'
                              : 'bg-amber-500/10 dark:bg-[#D4AF37]/15 border-amber-500/30 dark:border-[#D4AF37]/30 text-amber-800 dark:text-[#F3E5AB]'
                          }`}
                        >
                          {isFree ? 'Chơi thử 0đ' : formatVND(game.price)}
                        </span>
                        {game.storageKey && (
                          <span className="rounded px-2 py-0.5 text-[11px] font-medium border bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400">
                            Private File
                          </span>
                        )}
                        {!game.isPublished && (
                          <span className="rounded px-2 py-0.5 text-[11px] font-medium border bg-zinc-500/10 border-zinc-500/30 text-zinc-500">
                            Đang ẩn
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-zinc-500 truncate mt-0.5">
                        /games/{game.slug} · {game.downloadCount} lượt tải/chơi
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {isFree ? (
                      <button
                        type="button"
                        onClick={() => startSetPaid(game)}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/10 px-2.5 py-1.5 text-xs font-medium text-amber-800 dark:text-[#F3E5AB] hover:bg-amber-500/20"
                      >
                        <Coins className="h-3.5 w-3.5" />
                        Set bán
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startSetPaid(game)}
                          className="inline-flex items-center gap-1 rounded-lg border border-amber-600/30 dark:border-[#D4AF37]/30 px-2.5 py-1.5 text-xs text-amber-800 dark:text-[#F3E5AB] hover:bg-amber-500/10"
                        >
                          Đổi giá
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSetFree(game)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20"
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
                      className="rounded-lg border border-zinc-200 dark:border-white/[0.1] p-2 text-zinc-500 hover:text-amber-600 dark:hover:text-[#F3E5AB]"
                    >
                      {game.isPublished ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </button>

                    <Link
                      to={`/games/${game.slug}`}
                      target="_blank"
                      className="rounded-lg border border-zinc-200 dark:border-white/[0.1] p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                      title="Xem trang Game"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleDelete(game.id)}
                      className="rounded-lg border border-red-500/30 p-2 text-red-500 dark:text-red-400 hover:bg-red-500/10"
                      title="Xóa game"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {isEditingPrice && (
                  <div className="pt-2.5 border-t border-zinc-200/80 dark:border-white/[0.08] flex flex-wrap items-center gap-2">
                    <input
                      type="number"
                      min={1000}
                      step={1000}
                      value={draftPrice}
                      onChange={(e) => setDraftPrice(Number(e.target.value))}
                      placeholder="Giá bán VND"
                      className="w-36 rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-[#0B0B11] px-2.5 py-1.5 text-xs font-mono"
                    />
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={draftOriginalPrice}
                      onChange={(e) => setDraftOriginalPrice(e.target.value)}
                      placeholder="Giá gốc (tuỳ chọn)"
                      className="w-36 rounded-lg border border-zinc-200 dark:border-white/[0.1] bg-zinc-50 dark:bg-[#0B0B11] px-2.5 py-1.5 text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleSavePaid(game.id)}
                      className="gold-btn inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Lưu giá bán
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPriceId(null)}
                      className="rounded-lg border border-zinc-200 dark:border-white/[0.1] px-3 py-1.5 text-xs text-zinc-500"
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
    </AdminShell>
  );
};
