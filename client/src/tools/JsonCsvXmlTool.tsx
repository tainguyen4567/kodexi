import React, { useState } from 'react';
import { ArrowLeftRight, Check, Copy, Download } from 'lucide-react';

export const JsonCsvXmlTool: React.FC = () => {
  const [input, setInput] = useState(
    '[\n  {"id": 1, "name": "Kodexi Store", "price": 299000},\n  {"id": 2, "name": "QR Tool", "price": 0}\n]'
  );
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const jsonToCsv = () => {
    setError('');
    try {
      const arr = JSON.parse(input);
      if (!Array.isArray(arr) || arr.length === 0) {
        throw new Error('JSON phải là một mảng object không rỗng');
      }
      const headers = Array.from(new Set(arr.flatMap((obj) => Object.keys(obj))));
      const escapeCell = (val: unknown) => {
        const str = val === null || val === undefined ? '' : String(val);
        return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
      };
      const lines = [
        headers.join(','),
        ...arr.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
      ];
      setOutput(lines.join('\n'));
    } catch (e: unknown) {
      setError((e as Error).message || 'JSON không hợp lệ');
    }
  };

  const csvToJson = () => {
    setError('');
    try {
      const lines = input.trim().split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) throw new Error('CSV phải có ít nhất 1 dòng tiêu đề và 1 dòng dữ liệu');
      const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
      const result = lines.slice(1).map((line) => {
        const values = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
        const obj: Record<string, string> = {};
        headers.forEach((h, idx) => {
          obj[h] = values[idx] ?? '';
        });
        return obj;
      });
      setOutput(JSON.stringify(result, null, 2));
    } catch (e: unknown) {
      setError((e as Error).message || 'CSV không hợp lệ');
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDownload = (ext: 'csv' | 'json') => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kodexi-converted.${ext}`;
    a.click();
  };

  return (
    <div className="bento-card p-6 space-y-5">
      <div className="flex items-center gap-2">
        <ArrowLeftRight className="h-5 w-5 text-amber-400" />
        <h2 className="text-lg font-semibold">Chuyển đổi JSON ↔ CSV</h2>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea
          rows={8}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Dán JSON array hoặc CSV..."
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent p-3 text-xs font-mono focus:outline-none focus:border-indigo-500"
        />
        <textarea
          rows={8}
          readOnly
          value={output}
          placeholder="Kết quả chuyển đổi..."
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/50 dark:bg-zinc-950/50 p-3 text-xs font-mono focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={jsonToCsv} className="rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-3.5 py-2 text-xs font-medium">
          JSON → CSV
        </button>
        <button type="button" onClick={csvToJson} className="rounded-lg border border-zinc-200 dark:border-zinc-800 px-3.5 py-2 text-xs font-medium">
          CSV → JSON
        </button>
        <button type="button" onClick={handleCopy} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium">
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Đã copy' : 'Copy'}
        </button>
        {output && (
          <button
            type="button"
            onClick={() => handleDownload(output.trim().startsWith('[') ? 'json' : 'csv')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium"
          >
            <Download className="h-3.5 w-3.5" />
            Tải file
          </button>
        )}
      </div>
    </div>
  );
};
