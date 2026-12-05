import React, { useState } from 'react';
import { Braces, Check, Copy, Minimize2, Sparkles } from 'lucide-react';

type Mode = 'json' | 'sql';

const formatSqlBasic = (sql: string): string => {
  const keywords = [
    'SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'JOIN',
    'ON', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET', 'INSERT INTO',
    'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'AND', 'OR',
  ];
  let formatted = sql.trim().replace(/\s+/g, ' ');
  keywords.forEach((kw) => {
    const regex = new RegExp(`\\b${kw}\\b`, 'gi');
    formatted = formatted.replace(regex, `\n${kw}`);
  });
  return formatted.trim();
};

export const JsonSqlFormatter: React.FC = () => {
  const [mode, setMode] = useState<Mode>('json');
  const [input, setInput] = useState('{"project":"Kodexi","stack":["React","TypeScript","Node.js"],"free":true}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleFormat = () => {
    setError('');
    if (!input.trim()) {
      setOutput('');
      return;
    }
    if (mode === 'json') {
      try {
        const parsed = JSON.parse(input);
        setOutput(JSON.stringify(parsed, null, 2));
      } catch (e: unknown) {
        setError((e as Error).message || 'JSON không hợp lệ');
      }
    } else {
      setOutput(formatSqlBasic(input));
    }
  };

  const handleMinify = () => {
    setError('');
    if (mode === 'json') {
      try {
        const parsed = JSON.parse(input);
        setOutput(JSON.stringify(parsed));
      } catch (e: unknown) {
        setError((e as Error).message || 'JSON không hợp lệ');
      }
    } else {
      setOutput(input.trim().replace(/\s+/g, ' '));
    }
  };

  const handleCopy = async () => {
    const text = output || input;
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="bento-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Braces className="h-5 w-5 text-amber-400" />
          <h2 className="text-lg font-semibold">Format & Validate JSON / SQL</h2>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 p-1">
          <button
            type="button"
            onClick={() => {
              setMode('json');
              setError('');
            }}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              mode === 'json'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            JSON
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('sql');
              setError('');
            }}
            className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
              mode === 'sql'
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            SQL
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400 font-mono">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Input ({mode.toUpperCase()})</label>
          <textarea
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={mode === 'json' ? '{"key": "value"}' : 'SELECT id, title FROM products WHERE is_published = true'}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent p-3 text-xs font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Output</label>
          <textarea
            rows={10}
            readOnly
            value={output}
            placeholder="Kết quả sau khi format..."
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-950/50 p-3 text-xs font-mono focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleFormat}
          className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-xs font-medium hover:opacity-90"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Format đẹp
        </button>
        <button
          type="button"
          onClick={handleMinify}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
        >
          <Minimize2 className="h-3.5 w-3.5" />
          Minify (1 dòng)
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Đã copy' : 'Copy kết quả'}
        </button>
      </div>
    </div>
  );
};
