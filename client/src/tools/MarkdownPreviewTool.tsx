import React, { useMemo, useState } from 'react';
import { Check, Copy, FileCode } from 'lucide-react';

const mdToHtml = (md: string): string => {
  return md
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(/`([^`]+)`/gim, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" target="_blank" rel="noreferrer">$1</a>')
    .replace(/\n/gim, '<br />\n');
};

export const MarkdownPreviewTool: React.FC = () => {
  const [md, setMd] = useState(
    '# Xin chào Kodexi\n\nĐây là công cụ **Markdown → HTML** chạy trực tiếp trên trình duyệt.\n\n- Hỗ trợ `inline code`\n- Hỗ trợ [liên kết](https://kodexi-vn.vercel.app)'
  );
  const [copied, setCopied] = useState(false);

  const html = useMemo(() => mdToHtml(md), [md]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(html);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="bento-card p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileCode className="h-5 w-5 text-amber-400" />
          <h2 className="text-lg font-semibold">Chuyển Markdown sang HTML</h2>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Đã copy HTML' : 'Copy HTML'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Markdown Input</label>
          <textarea
            rows={9}
            value={md}
            onChange={(e) => setMd(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent p-3 text-xs font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">HTML Output</label>
          <textarea
            rows={9}
            readOnly
            value={html}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-950/50 p-3 text-xs font-mono focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
};
