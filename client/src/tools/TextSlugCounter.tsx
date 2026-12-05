import React, { useMemo, useState } from 'react';
import { Check, Copy, Type } from 'lucide-react';

const removeVietnameseTones = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');

const toSlug = (str: string) =>
  removeVietnameseTones(str)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

export const TextSlugCounter: React.FC = () => {
  const [text, setText] = useState(
    'Kodexi — Nền tảng Source Code & Công cụ lập trình miễn phí cho người Việt!'
  );
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const trimmed = text.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const lines = text ? text.split(/\r\n|\r|\n/).length : 0;
    return { words, chars, charsNoSpace, lines };
  }, [text]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="bento-card p-6 space-y-5">
      <div className="flex items-center gap-2">
        <Type className="h-5 w-5 text-cyan-400" />
        <h2 className="text-lg font-semibold">Đếm từ, Tạo Slug URL & Xử lý văn bản Tiếng Việt</h2>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          ['Số từ', stats.words],
          ['Ký tự', stats.chars],
          ['Không dấu cách', stats.charsNoSpace],
          ['Số dòng', stats.lines],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3">
            <p className="text-[11px] text-zinc-500">{label}</p>
            <p className="text-lg font-bold mt-0.5">{value}</p>
          </div>
        ))}
      </div>

      <textarea
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Nhập hoặc dán văn bản tại đây..."
        className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent p-3 text-sm focus:outline-none focus:border-indigo-500"
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setText(text.toUpperCase())}
          className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
        >
          CHỮ HOA
        </button>
        <button
          type="button"
          onClick={() => setText(text.toLowerCase())}
          className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
        >
          chữ thường
        </button>
        <button
          type="button"
          onClick={() => setText(removeVietnameseTones(text))}
          className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
        >
          Bỏ dấu tiếng Việt
        </button>
        <button
          type="button"
          onClick={() => setText(toSlug(text))}
          className="rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-3 py-1.5 text-xs font-medium"
        >
          Tạo slug-url
        </button>
        <button
          type="button"
          onClick={() =>
            setText(
              Array.from(new Set(text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))).join('\n')
            )
          }
          className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
        >
          Xóa dòng trống & trùng
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-1.5 text-xs font-medium"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Đã copy' : 'Copy'}
        </button>
      </div>
    </div>
  );
};
