import React, { useMemo, useState } from 'react';
import { Binary } from 'lucide-react';

const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

const readTriple = (n: number, full: boolean): string => {
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const u = n % 10;
  let res = '';
  if (h > 0 || full) {
    res += `${DIGITS[h]} trăm `;
    if (t === 0 && u > 0) res += 'lẻ ';
  }
  if (t > 1) {
    res += `${DIGITS[t]} mươi `;
    if (u === 1) res += 'mốt ';
    else if (u === 5) res += 'lăm ';
    else if (u > 0) res += `${DIGITS[u]} `;
  } else if (t === 1) {
    res += 'mười ';
    if (u === 5) res += 'lăm ';
    else if (u > 0) res += `${DIGITS[u]} `;
  } else if (u > 0) {
    res += `${DIGITS[u]} `;
  }
  return res.trim();
};

const numberToVietnamese = (num: number): string => {
  if (!Number.isFinite(num) || num < 0) return 'Số không hợp lệ';
  if (num === 0) return 'Không đồng';
  const units = ['', 'nghìn', 'triệu', 'tỷ'];
  let n = Math.floor(num);
  const groups: number[] = [];
  while (n > 0) {
    groups.push(n % 1000);
    n = Math.floor(n / 1000);
  }
  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] > 0) {
      parts.push(`${readTriple(groups[i], i < groups.length - 1)} ${units[i]}`.trim());
    }
  }
  const sentence = parts.join(' ').trim() + ' đồng';
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
};

export const NumberBaseWordsTool: React.FC = () => {
  const [numStr, setNumStr] = useState('1250000');

  const parsed = useMemo(() => {
    const n = Number(numStr);
    if (!numStr.trim() || Number.isNaN(n) || !Number.isInteger(n) || n < 0) {
      return null;
    }
    return {
      words: numberToVietnamese(n),
      bin: n.toString(2),
      oct: n.toString(8),
      hex: n.toString(16).toUpperCase(),
    };
  }, [numStr]);

  return (
    <div className="bento-card p-6 space-y-5">
      <div className="flex items-center gap-2">
        <Binary className="h-5 w-5 text-cyan-400" />
        <h2 className="text-lg font-semibold">Đổi số thành chữ Tiếng Việt & Hệ cơ số (Bin/Oct/Hex)</h2>
      </div>

      <div>
        <label className="block text-xs text-zinc-500 mb-1.5">Nhập số nguyên dương (Decimal)</label>
        <input
          type="number"
          min={0}
          value={numStr}
          onChange={(e) => setNumStr(e.target.value)}
          className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm font-mono focus:outline-none focus:border-indigo-500"
        />
      </div>

      {parsed ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <p className="text-xs text-emerald-400">Đọc bằng chữ (Tiếng Việt)</p>
            <p className="text-base font-semibold mt-1 text-emerald-300">{parsed.words}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3">
              <p className="text-zinc-500 font-sans">Binary (Hệ 2)</p>
              <p className="mt-1 break-all font-semibold">{parsed.bin}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3">
              <p className="text-zinc-500 font-sans">Octal (Hệ 8)</p>
              <p className="mt-1 break-all font-semibold">{parsed.oct}</p>
            </div>
            <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3">
              <p className="text-zinc-500 font-sans">Hexadecimal (Hệ 16)</p>
              <p className="mt-1 break-all font-semibold">0x{parsed.hex}</p>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-xs text-red-400">Vui lòng nhập số nguyên dương hợp lệ.</p>
      )}
    </div>
  );
};
