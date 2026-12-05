import React, { useMemo, useState } from 'react';
import { Regex } from 'lucide-react';

const PRESETS = [
  { label: 'Email', pattern: '[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}', flags: 'g' },
  { label: 'SĐT Việt Nam', pattern: '(0|\\+84)(3|5|7|8|9)[0-9]{8}', flags: 'g' },
  { label: 'URL', pattern: 'https?:\\/\\/[\\w.-]+(?:\\.[\\w.-]+)+[\\w\\-._~:/?#[\\]@!$&\'()*+,;=]*', flags: 'gi' },
];

export const RegexTester: React.FC = () => {
  const [pattern, setPattern] = useState('[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}');
  const [flags, setFlags] = useState('g');
  const [testText, setTestText] = useState(
    'Liên hệ admin@kodexi.dev hoặc tantainguyen5342@gmail.com, SĐT: 0772141046'
  );

  const { matches, error } = useMemo(() => {
    if (!pattern) return { matches: [] as string[], error: '' };
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const regex = new RegExp(pattern, safeFlags);
      const found = Array.from(testText.matchAll(regex)).map((m) => m[0]);
      return { matches: found, error: '' };
    } catch (e: unknown) {
      return { matches: [] as string[], error: (e as Error).message };
    }
  }, [pattern, flags, testText]);

  return (
    <div className="bento-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Regex className="h-5 w-5 text-pink-400" />
          <h2 className="text-lg font-semibold">Regex Tester (JavaScript)</h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setPattern(p.pattern);
                setFlags(p.flags);
              }}
              className="rounded-md border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 text-[11px] hover:border-indigo-500"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-9">
          <label className="block text-xs text-zinc-500 mb-1">Regular Expression</label>
          <input
            type="text"
            value={pattern}
            onChange={(e) => setPattern(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-xs font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-xs text-zinc-500 mb-1">Flags (g, i, m)</label>
          <input
            type="text"
            value={flags}
            onChange={(e) => setFlags(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-xs font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400 font-mono">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs text-zinc-500 mb-1">Test String</label>
        <textarea
          rows={5}
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent p-3 text-xs font-mono focus:outline-none focus:border-indigo-500"
        />
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 bg-zinc-100/50 dark:bg-zinc-950/50 space-y-2">
        <div className="text-xs font-medium text-zinc-500">
          Kết quả khớp ({matches.length} matches):
        </div>
        {matches.length === 0 ? (
          <p className="text-xs text-zinc-400">Không có chuỗi nào khớp.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {matches.map((m, i) => (
              <span
                key={i}
                className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-xs font-mono text-emerald-400"
              >
                {m}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
