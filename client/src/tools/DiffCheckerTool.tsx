import React, { useMemo, useState } from 'react';
import { GitCompare } from 'lucide-react';

export const DiffCheckerTool: React.FC = () => {
  const [left, setLeft] = useState('const app = "Kodexi v1";\nconst port = 5000;\nconst free = true;');
  const [right, setRight] = useState('const app = "Kodexi v2";\nconst port = 5000;\nconst tools = 16;');

  const diffs = useMemo(() => {
    const linesA = left.split('\n');
    const linesB = right.split('\n');
    const maxLen = Math.max(linesA.length, linesB.length);
    const rows: { line: number; a?: string; b?: string; same: boolean }[] = [];

    for (let i = 0; i < maxLen; i++) {
      const a = linesA[i];
      const b = linesB[i];
      rows.push({ line: i + 1, a, b, same: a === b });
    }
    return rows;
  }, [left, right]);

  return (
    <div className="bento-card p-6 space-y-5">
      <div className="flex items-center gap-2">
        <GitCompare className="h-5 w-5 text-indigo-400" />
        <h2 className="text-lg font-semibold">So sánh văn bản / Code (Diff Checker)</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Văn bản gốc (A)</label>
          <textarea
            rows={6}
            value={left}
            onChange={(e) => setLeft(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent p-3 text-xs font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Văn bản mới (B)</label>
          <textarea
            rows={6}
            value={right}
            onChange={(e) => setRight(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent p-3 text-xs font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden text-xs font-mono">
        {diffs.map((row) => (
          <div
            key={row.line}
            className={`grid grid-cols-12 border-b last:border-b-0 border-zinc-200/60 dark:border-zinc-800/60 ${
              row.same ? '' : 'bg-amber-500/5'
            }`}
          >
            <div className="col-span-1 px-2 py-1.5 text-zinc-400 border-r border-zinc-200/60 dark:border-zinc-800/60 text-center">
              {row.line}
            </div>
            <div
              className={`col-span-5 px-3 py-1.5 whitespace-pre-wrap break-all ${
                !row.same && row.a !== undefined ? 'bg-red-500/10 text-red-400' : ''
              }`}
            >
              {row.a ?? ''}
            </div>
            <div
              className={`col-span-6 px-3 py-1.5 whitespace-pre-wrap break-all border-l border-zinc-200/60 dark:border-zinc-800/60 ${
                !row.same && row.b !== undefined ? 'bg-emerald-500/10 text-emerald-400' : ''
              }`}
            >
              {row.b ?? ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
