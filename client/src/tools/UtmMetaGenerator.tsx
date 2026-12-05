import React, { useMemo, useState } from 'react';
import { Check, Copy, Link2 } from 'lucide-react';

export const UtmMetaGenerator: React.FC = () => {
  const [url, setUrl] = useState('https://kodexi-vn.vercel.app');
  const [source, setSource] = useState('facebook');
  const [medium, setMedium] = useState('social');
  const [campaign, setCampaign] = useState('launch_2026');
  const [title, setTitle] = useState('Kodexi — Source Code & Dev Tools');
  const [desc, setDesc] = useState('Kho Source Code TypeScript & Công cụ lập trình miễn phí.');
  const [copied, setCopied] = useState(false);

  const utmUrl = useMemo(() => {
    try {
      const u = new URL(url.trim() || 'https://kodexi-vn.vercel.app');
      if (source) u.searchParams.set('utm_source', source.trim());
      if (medium) u.searchParams.set('utm_medium', medium.trim());
      if (campaign) u.searchParams.set('utm_campaign', campaign.trim());
      return u.toString();
    } catch {
      return 'URL gốc không hợp lệ';
    }
  }, [url, source, medium, campaign]);

  const metaCode = `<title>${title}</title>
<meta name="description" content="${desc}" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${desc}" />
<meta property="og:url" content="${url}" />`;

  const copyText = async (val: string) => {
    await navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="bento-card p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Link2 className="h-5 w-5 text-indigo-400" />
        <h2 className="text-lg font-semibold">Tạo UTM Link Tracking & SEO Meta Tags</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <h3 className="text-sm font-semibold">1. UTM Link Builder</h3>
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="URL gốc" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-xs" />
          <div className="grid grid-cols-3 gap-2">
            <input value={source} onChange={(e) => setSource(e.target.value)} placeholder="utm_source" className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-2.5 py-1.5 text-xs" />
            <input value={medium} onChange={(e) => setMedium(e.target.value)} placeholder="utm_medium" className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-2.5 py-1.5 text-xs" />
            <input value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="utm_campaign" className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-2.5 py-1.5 text-xs" />
          </div>
          <div className="rounded-lg bg-zinc-100/60 dark:bg-zinc-950/60 p-2.5 text-xs font-mono break-all">
            {utmUrl}
          </div>
          <button type="button" onClick={() => copyText(utmUrl)} className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-3 py-1.5 text-xs font-medium">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            Copy UTM Link
          </button>
        </div>

        <div className="space-y-3 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <h3 className="text-sm font-semibold">2. SEO & Open Graph Generator</h3>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Meta Title" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-xs" />
          <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Meta Description" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-xs" />
          <textarea readOnly rows={4} value={metaCode} className="w-full rounded-lg bg-zinc-100/60 dark:bg-zinc-950/60 p-2.5 text-[11px] font-mono" />
          <button type="button" onClick={() => copyText(metaCode)} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium">
            <Copy className="h-3.5 w-3.5" />
            Copy HTML Meta
          </button>
        </div>
      </div>
    </div>
  );
};
