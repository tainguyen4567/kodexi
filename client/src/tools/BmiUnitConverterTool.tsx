import React, { useMemo, useState } from 'react';
import { Activity } from 'lucide-react';

export const BmiUnitConverterTool: React.FC = () => {
  const [weight, setWeight] = useState(65);
  const [heightCm, setHeightCm] = useState(170);
  const [mb, setMb] = useState(1024);

  const bmi = useMemo(() => {
    const h = heightCm / 100;
    if (h <= 0 || weight <= 0) return { val: 0, label: 'Không hợp lệ', color: 'text-zinc-400' };
    const val = Number((weight / (h * h)).toFixed(1));
    if (val < 18.5) return { val, label: 'Thiếu cân', color: 'text-amber-400' };
    if (val < 25) return { val, label: 'Bình thường (Chuẩn)', color: 'text-emerald-400' };
    if (val < 30) return { val, label: 'Thừa cân', color: 'text-amber-400' };
    return { val, label: 'Béo phì', color: 'text-red-400' };
  }, [weight, heightCm]);

  return (
    <div className="bento-card p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Activity className="h-5 w-5 text-rose-400" />
        <h2 className="text-lg font-semibold">Tính chỉ số BMI & Quy đổi dung lượng dữ liệu</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
          <h3 className="text-sm font-semibold">1. Tính chỉ số BMI</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Cân nặng (kg)</label>
              <input type="number" value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-sm font-mono" />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Chiều cao (cm)</label>
              <input type="number" value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-sm font-mono" />
            </div>
          </div>
          <div className="rounded-lg bg-zinc-100/60 dark:bg-zinc-950/60 p-3 flex items-center justify-between">
            <span className="text-xs text-zinc-500">BMI: <strong className="text-base text-zinc-900 dark:text-white">{bmi.val}</strong></span>
            <span className={`text-xs font-semibold ${bmi.color}`}>{bmi.label}</span>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
          <h3 className="text-sm font-semibold">2. Quy đổi dữ liệu (MB → KB / GB / TB)</h3>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Dung lượng (MB)</label>
            <input type="number" min={0} value={mb} onChange={(e) => setMb(Number(e.target.value))} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-sm font-mono" />
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs font-mono">
            <div className="rounded border border-zinc-200 dark:border-zinc-800 p-2">
              <div className="text-zinc-500 font-sans">KB</div>
              <div className="font-semibold mt-0.5">{(mb * 1024).toLocaleString()}</div>
            </div>
            <div className="rounded border border-zinc-200 dark:border-zinc-800 p-2">
              <div className="text-zinc-500 font-sans">GB</div>
              <div className="font-semibold mt-0.5">{(mb / 1024).toFixed(3)}</div>
            </div>
            <div className="rounded border border-zinc-200 dark:border-zinc-800 p-2">
              <div className="text-zinc-500 font-sans">TB</div>
              <div className="font-semibold mt-0.5">{(mb / (1024 * 1024)).toFixed(5)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
