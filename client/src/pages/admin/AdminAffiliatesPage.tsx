import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check, Copy, ExternalLink, Plus, Power, Trash2 } from 'lucide-react';
import { affiliateService } from '../../services/affiliateService';
import { AffiliateLink } from '../../types';
import { AdminRowSkeleton } from '../../components/common/Skeleton';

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
    <div className="space-y-6">
      <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" />
        Quay lại Dashboard
      </Link>

      <h1 className="text-xl font-bold">Quản lý Affiliate & Native Sponsor (/api/go/:id)</h1>

      <form onSubmit={handleCreate} className="bento-card p-5 space-y-4">
        <h2 className="text-sm font-semibold">Tạo link Affiliate / Sponsor mới</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <input
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Mã ngắn (vd: vultr-vps)"
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Tên hiển thị (vd: Vultr $100 Credit)..."
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <input
            required
            type="url"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="Link Affiliate thật (https://...)"
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Danh mục (Hosting / VPS, AI Tool, Domain)"
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
        </div>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mô tả ngắn hiển thị trên thẻ Sponsor..."
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-xs font-medium"
        >
          <Plus className="h-3.5 w-3.5" />
          Tạo link Affiliate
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
          links.map((link) => (
            <div key={link.id} className="bento-card p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-sm truncate">{link.name}</p>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                    link.isActive
                      ? 'bg-emerald-500/10 text-emerald-400'
                      : 'bg-zinc-500/10 text-zinc-400'
                  }`}
                >
                  {link.isActive ? 'Active' : 'Paused'}
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5 truncate">
                /api/go/{link.code} • <span className="text-emerald-400 font-medium">{link.clicks} clicks</span> •{' '}
                <span className="font-mono">{link.targetUrl}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(link)}
                title="Copy link tracking"
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-2 text-zinc-400 hover:text-white"
              >
                {copiedId === link.id ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => handleToggleActive(link)}
                title="Bật / Tắt hiển thị"
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-2 text-zinc-400 hover:text-amber-400"
              >
                <Power className="h-4 w-4" />
              </button>
              <a
                href={affiliateService.getTrackingUrl(link.code)}
                target="_blank"
                rel="noreferrer"
                title="Test redirect"
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-2 text-zinc-400 hover:text-white"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => handleDelete(link.id)}
                title="Xóa"
                className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          ))
        )}
      </div>
    </div>
  );
};
