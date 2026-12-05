import React, { useMemo, useState } from 'react';
import { Clock } from 'lucide-react';

const CRON_PRESETS = [
  { label: 'Mỗi phút', expr: '* * * * *', desc: 'Chạy mỗi phút 1 lần' },
  { label: 'Mỗi giờ', expr: '0 * * * *', desc: 'Chạy vào phút thứ 0 mỗi giờ' },
  { label: '0h mỗi ngày', expr: '0 0 * * *', desc: 'Chạy lúc 00:00 mỗi ngày' },
  { label: 'Thứ 2 hàng tuần', expr: '0 9 * * 1', desc: 'Chạy lúc 09:00 sáng thứ Hai hàng tuần' },
];

export const TimestampCronTool: React.FC = () => {
  const [ts, setTs] = useState(() => Math.floor(Date.now() / 1000).toString());
  const [cron, setCron] = useState('0 */6 * * *');

  const parsedDate = useMemo(() => {
    const num = Number(ts);
    if (!ts.trim() || Number.isNaN(num)) return null;
    const ms = ts.trim().length > 10 ? num : num * 1000;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return null;
    return {
      local: d.toLocaleString('vi-VN'),
      iso: d.toISOString(),
    };
  }, [ts]);

  const cronParts = useMemo(() => {
    const parts = cron.trim().split(/\s+/);
    if (parts.length !== 5) return null;
    return {
      minute: parts[0],
      hour: parts[1],
      day: parts[2],
      month: parts[3],
      weekday: parts[4],
    };
  }, [cron]);

  return (
    <div className="bento-card p-6 space-y-6">
      <div className="flex items-center gap-2">
        <Clock className="h-5 w-5 text-blue-400" />
        <h2 className="text-lg font-semibold">Unix Timestamp Converter & Cron Helper</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Unix Timestamp → Ngày giờ</h3>
            <button
              type="button"
              onClick={() => setTs(Math.floor(Date.now() / 1000).toString())}
              className="text-xs text-indigo-400 hover:underline"
            >
              Lấy hiện tại
            </button>
          </div>
          <input
            type="text"
            value={ts}
            onChange={(e) => setTs(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm font-mono"
          />
          {parsedDate ? (
            <div className="text-xs space-y-1 text-zinc-500">
              <p>Giờ VN: <strong className="text-zinc-900 dark:text-white">{parsedDate.local}</strong></p>
              <p>ISO 8601: <span className="font-mono">{parsedDate.iso}</span></p>
            </div>
          ) : (
            <p className="text-xs text-red-400">Timestamp không hợp lệ</p>
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4">
          <h3 className="text-sm font-semibold">Cron Expression (5 phần)</h3>
          <input
            type="text"
            value={cron}
            onChange={(e) => setCron(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-sm font-mono"
          />
          <div className="flex flex-wrap gap-1.5">
            {CRON_PRESETS.map((p) => (
              <button
                key={p.expr}
                type="button"
                onClick={() => setCron(p.expr)}
                className="rounded border border-zinc-200 dark:border-zinc-800 px-2 py-0.5 text-[11px] hover:border-indigo-500"
              >
                {p.label}
              </button>
            ))}
          </div>
          {cronParts ? (
            <div className="grid grid-cols-5 gap-2 text-center text-[11px] pt-1">
              {[
                ['Phút', cronParts.minute],
                ['Giờ', cronParts.hour],
                ['Ngày', cronParts.day],
                ['Tháng', cronParts.month],
                ['Thứ', cronParts.weekday],
              ].map(([lbl, val]) => (
                <div key={lbl} className="rounded border border-zinc-200 dark:border-zinc-800 p-1.5">
                  <div className="text-zinc-500">{lbl}</div>
                  <div className="font-mono font-semibold mt-0.5">{val}</div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-red-400">Cron phải gồm đúng 5 phần cách nhau bởi dấu cách</p>
          )}
        </div>
      </div>
    </div>
  );
};
