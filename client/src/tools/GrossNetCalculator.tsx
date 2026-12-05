import React, { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { formatVND } from '../utils/format';

const calcPit = (taxableIncome: number): number => {
  if (taxableIncome <= 0) return 0;
  const brackets = [
    [5_000_000, 0.05],
    [5_000_000, 0.1],
    [8_000_000, 0.15],
    [14_000_000, 0.2],
    [20_000_000, 0.25],
    [28_000_000, 0.3],
    [Infinity, 0.35],
  ];
  let remaining = taxableIncome;
  let tax = 0;
  for (const [limit, rate] of brackets) {
    const chunk = Math.min(remaining, limit);
    tax += chunk * rate;
    remaining -= chunk;
    if (remaining <= 0) break;
  }
  return Math.round(tax);
};

export const GrossNetCalculator: React.FC = () => {
  const [gross, setGross] = useState(20_000_000);
  const [dependents, setDependents] = useState(0);

  const result = useMemo(() => {
    const insuranceBase = Math.min(gross, 46_800_000);
    const bhxh = Math.round(insuranceBase * 0.08);
    const bhyt = Math.round(insuranceBase * 0.015);
    const bhtn = Math.round(Math.min(gross, 99_200_000) * 0.01);
    const totalInsurance = bhxh + bhyt + bhtn;

    const incomeBeforeTax = gross - totalInsurance;
    const personalDeduction = 11_000_000;
    const dependentDeduction = dependents * 4_400_000;
    const taxableIncome = Math.max(0, incomeBeforeTax - personalDeduction - dependentDeduction);
    const pit = calcPit(taxableIncome);
    const net = incomeBeforeTax - pit;

    return { bhxh, bhyt, bhtn, totalInsurance, taxableIncome, pit, net };
  }, [gross, dependents]);

  return (
    <div className="bento-card p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Calculator className="h-5 w-5 text-emerald-400" />
        <h2 className="text-lg font-semibold">Tính lương Gross → Net & Thuế TNCN (Việt Nam)</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Lương Gross (VND)</label>
          <input
            type="number"
            step={500000}
            min={0}
            value={gross}
            onChange={(e) => setGross(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 mb-1.5">Số người phụ thuộc</label>
          <input
            type="number"
            min={0}
            max={20}
            value={dependents}
            onChange={(e) => setDependents(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
          <p className="text-xs text-emerald-400">Lương Net thực nhận</p>
          <p className="text-xl font-bold mt-1 text-emerald-400">{formatVND(result.net)}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <p className="text-xs text-zinc-500">Bảo hiểm (10.5%)</p>
          <p className="text-lg font-semibold mt-1">{formatVND(result.totalInsurance)}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <p className="text-xs text-zinc-500">Thuế TNCN phải nộp</p>
          <p className="text-lg font-semibold mt-1 text-amber-400">{formatVND(result.pit)}</p>
        </div>
      </div>

      <div className="text-xs text-zinc-500 space-y-1 border-t border-zinc-200 dark:border-zinc-800 pt-3">
        <p>Chi tiết khấu trừ: BHXH (8%): {formatVND(result.bhxh)} • BHYT (1.5%): {formatVND(result.bhyt)} • BHTN (1%): {formatVND(result.bhtn)}</p>
        <p>Giảm trừ bản thân: 11.000.000đ • Giảm trừ người phụ thuộc: {formatVND(dependents * 4_400_000)}</p>
      </div>
    </div>
  );
};
