import React, { useMemo, useState } from 'react';
import { TrendingUp } from 'lucide-react';
import { formatVND } from '../utils/format';

export const CompoundLoanCalculator: React.FC = () => {
  const [mode, setMode] = useState<'compound' | 'loan'>('compound');
  const [principal, setPrincipal] = useState(100_000_000);
  const [monthlyAdd, setMonthlyAdd] = useState(5_000_000);
  const [rate, setRate] = useState(7.5);
  const [years, setYears] = useState(5);

  const compound = useMemo(() => {
    const months = years * 12;
    const r = rate / 100 / 12;
    let total = principal;
    for (let i = 0; i < months; i++) {
      total = total * (1 + r) + monthlyAdd;
    }
    const invested = principal + monthlyAdd * months;
    return {
      total: Math.round(total),
      invested: Math.round(invested),
      profit: Math.round(total - invested),
    };
  }, [principal, monthlyAdd, rate, years]);

  const loan = useMemo(() => {
    const months = years * 12;
    const r = rate / 100 / 12;
    if (months <= 0) return { monthly: 0, totalPaid: 0, interest: 0 };
    const monthly =
      r === 0
        ? principal / months
        : (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
    const totalPaid = monthly * months;
    return {
      monthly: Math.round(monthly),
      totalPaid: Math.round(totalPaid),
      interest: Math.round(totalPaid - principal),
    };
  }, [principal, rate, years]);

  return (
    <div className="bento-card p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-emerald-400" />
          <h2 className="text-lg font-semibold">Tính Lãi kép Tiết kiệm & Trả góp Vay Ngân hàng</h2>
        </div>

        <div className="flex gap-1 rounded-lg border border-zinc-200 dark:border-zinc-800 p-1">
          <button
            type="button"
            onClick={() => setMode('compound')}
            className={`rounded-md px-3 py-1 text-xs font-medium ${
              mode === 'compound' ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'text-zinc-500'
            }`}
          >
            Lãi kép
          </button>
          <button
            type="button"
            onClick={() => setMode('loan')}
            className={`rounded-md px-3 py-1 text-xs font-medium ${
              mode === 'loan' ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900' : 'text-zinc-500'
            }`}
          >
            Vay trả góp
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs text-zinc-500 mb-1">
            {mode === 'compound' ? 'Vốn ban đầu (VND)' : 'Số tiền vay (VND)'}
          </label>
          <input
            type="number"
            step={1000000}
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm font-mono"
          />
        </div>
        {mode === 'compound' && (
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Góp thêm mỗi tháng</label>
            <input
              type="number"
              step={500000}
              value={monthlyAdd}
              onChange={(e) => setMonthlyAdd(Number(e.target.value))}
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm font-mono"
            />
          </div>
        )}
        <div>
          <label className="block text-xs text-zinc-500 mb-1">Lãi suất (%/năm)</label>
          <input
            type="number"
            step={0.1}
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-500 mb-1">Thời hạn (Năm)</label>
          <input
            type="number"
            min={1}
            max={40}
            value={years}
            onChange={(e) => setYears(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm font-mono"
          />
        </div>
      </div>

      {mode === 'compound' ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4">
            <p className="text-xs text-emerald-400">Tổng nhận sau {years} năm</p>
            <p className="text-xl font-bold mt-1 text-emerald-400">{formatVND(compound.total)}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
            <p className="text-xs text-zinc-500">Tổng vốn đã góp</p>
            <p className="text-lg font-semibold mt-1">{formatVND(compound.invested)}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
            <p className="text-xs text-zinc-500">Tiền lãi sinh ra</p>
            <p className="text-lg font-semibold mt-1 text-amber-400">{formatVND(compound.profit)}</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-4">
            <p className="text-xs text-indigo-400">Trả góp mỗi tháng</p>
            <p className="text-xl font-bold mt-1 text-indigo-400">{formatVND(loan.monthly)}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
            <p className="text-xs text-zinc-500">Tổng gốc + lãi phải trả</p>
            <p className="text-lg font-semibold mt-1">{formatVND(loan.totalPaid)}</p>
          </div>
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
            <p className="text-xs text-zinc-500">Tổng tiền lãi</p>
            <p className="text-lg font-semibold mt-1 text-red-400">{formatVND(loan.interest)}</p>
          </div>
        </div>
      )}
    </div>
  );
};
