import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Plus, Trash2 } from 'lucide-react';
import { affiliateService } from '../../services/affiliateService';
import { AffiliateLink } from '../../types';

export const AdminAffiliatesPage: React.FC = () => {
  const [links, setLinks] = useState<AffiliateLink[]>([]);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [category, setCategory] = useState('Hosting / VPS');

  const load = () => affiliateService.listAdmin().then(setLinks).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    await affiliateService.create({ code, name, targetUrl, category, isActive: true });
    setCode('');
    setName('');
    setTargetUrl('');
    load();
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

      <h1 className="text-xl font-bold">Quản lý Affiliate Links (/api/go/:id)</h1>

      <form onSubmit={handleCreate} className="bento-card p-5 space-y-4">
        <h2 className="text-sm font-semibold">Tạo link Affiliate mới</h2>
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
            placeholder="Tên hiển thị..."
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <input
            required
            type="url"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="https://..."
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Danh mục (vd: AI Tool)"
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-xs font-medium"
        >
          <Plus className="h-3.5 w-3.5" />
          Tạo link Affiliate
        </button>
      </form>

      <div className="space-y-2">
        {links.map((link) => (
          <div key={link.id} className="bento-card p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-sm">{link.name}</p>
              <p className="text-xs text-zinc-500">
                /api/go/{link.code} • <span className="text-emerald-400 font-medium">{link.clicks} clicks</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={affiliateService.getTrackingUrl(link.code)}
                target="_blank"
                rel="noreferrer"
                className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-2 text-zinc-400 hover:text-white"
              >
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                onClick={() => handleDelete(link.id)}
                className="rounded-lg border border-red-500/30 p-2 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
