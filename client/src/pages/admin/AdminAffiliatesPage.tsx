import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ExternalLink, Link2, Plus, Power, Trash2 } from 'lucide-react';
import { affiliateService } from '../../services/affiliateService';
import { AffiliateLink } from '../../types';
import { AdminRowSkeleton } from '../../components/common/Skeleton';
import { AdminShell } from '../../components/admin/AdminShell';

export const AdminAffiliatesPage: React.FC = () => {
  const cached = affiliateService.getCachedAdmin();
  const [links, setLinks] = useState<AffiliateLink[]>(cached ?? []);
  const [loading, setLoading] = useState(!cached);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [category, setCategory] = useState('Hosting / VPS');
  const [description, setDescription] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = () =>
    affiliateService
      .listAdmin(setLinks)
      .then(setLinks)
      .catch(() => {})
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await affiliateService.create({
      code: code.trim(),
      name: name.trim(),
      targetUrl: targetUrl.trim(),
      category: category.trim(),
      description: description.trim() || undefined,
      isActive: true,
    });
    setCode('');
    setName('');
    setTargetUrl('');
    setDescription('');
    load();
  };

  const handleToggleActive = async (link: AffiliateLink) => {
    await affiliateService.update(link.id, {
      code: link.code,
      name: link.name,
      targetUrl: link.targetUrl,
      category: link.category || undefined,
      description: link.description || undefined,
      isActive: !link.isActive,
    });
    load();
  };

  const handleCopy = async (link: AffiliateLink) => {
    await navigator.clipboard.writeText(affiliateService.getTrackingUrl(link.code));
    setCopiedId(link.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDelete = async (id: string) => {
    await affiliateService.remove(id);
    load();
  };

  return (
    <AdminShell
      pathLabel="/admin/affiliates"
      title="Quản lý Affiliate & Native Sponsor (/api/go/:id)"
      subtitle="Theo dõi lượt click chuyển hướng thông minh cho VPS, Hosting, Domain và công cụ AI."
      icon={<Link2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />}
      actions={
        <Link
          to="/deals"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-amber-700 dark:text-[#D4AF37] hover:underline"
        >
          Xem trang Ưu đãi
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      }
    >
      <form onSubmit={handleCreate} className="bento-card p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-[#F5F2EA]">
          Tạo link Affiliate / Sponsor mới
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="admin-label">Mã ngắn</label>
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Mã ngắn (vd: vultr-vps)"
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Tên hiển thị</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tên hiển thị (vd: Vultr $100 Credit)..."
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Link Affiliate đích</label>
            <input
              required
              type="url"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              placeholder="Link Affiliate thật (https://...)"
              className="admin-input"
            />
          </div>
          <div>
            <label className="admin-label">Danh mục</label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Hosting / VPS, AI Tool, Domain"
              className="admin-input"
            />
          </div>
        </div>

        <div>
          <label className="admin-label">Mô tả ngắn hiển thị trên thẻ Sponsor</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Mô tả ngắn hiển thị trên thẻ Sponsor..."
            className="admin-input"
          />
        </div>

        <button
          type="submit"
          className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          Tạo link Affiliate
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {loading ? (
          <>
            <AdminRowSkeleton />
            <AdminRowSkeleton />
            <AdminRowSkeleton />
          </>
        ) : (
          links.map((link) => (
            <div key={link.id} className="bento-card p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm truncate">{link.name}</p>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                      link.isActive
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25'
                        : 'bg-zinc-500/10 text-zinc-500 border border-zinc-500/20'
                    }`}
                  >
                    {link.isActive ? 'Active' : 'Paused'}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-1 truncate">
                  /api/go/{link.code} ·{' '}
                  <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                    {link.clicks} clicks
                  </span>{' '}
                  · <span className="font-mono">{link.targetUrl}</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(link)}
                  title="Copy link tracking"
                  className="rounded-lg border border-zinc-200 dark:border-white/[0.1] p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                >
                  {copiedId === link.id ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleActive(link)}
                  title="Bật / Tắt hiển thị"
                  className="rounded-lg border border-zinc-200 dark:border-white/[0.1] p-2 text-zinc-500 hover:text-amber-500"
                >
                  <Power className="h-4 w-4" />
                </button>
                <a
                  href={affiliateService.getTrackingUrl(link.code)}
                  target="_blank"
                  rel="noreferrer"
                  title="Test redirect"
                  className="rounded-lg border border-zinc-200 dark:border-white/[0.1] p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => handleDelete(link.id)}
                  title="Xóa"
                  className="rounded-lg border border-red-500/30 p-2 text-red-500 dark:text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </AdminShell>
  );
};
