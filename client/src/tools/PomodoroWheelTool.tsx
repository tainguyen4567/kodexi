import React, { useEffect, useState } from 'react';
import { Dices, Pause, Play, RotateCcw, Timer } from 'lucide-react';

export const PomodoroWheelTool: React.FC = () => {
  // Pomodoro Timer (25m)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  // Random Picker
  const [itemsText, setItemsText] = useState('Trà sữa\nCơm tấm\nBún bò\nPhở\nBánh mì');
  const [winner, setWinner] = useState<string | null>(null);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const pickRandom = () => {
    const list = itemsText.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    if (list.length === 0) return;
    const picked = list[Math.floor(Math.random() * list.length)];
    setWinner(picked);
  };

  return (
    <div className="bento-card p-6 space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pomodoro */}
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 flex flex-col items-center justify-center space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Timer className="h-4 w-4 text-rose-400" />
            Đồng hồ tập trung Pomodoro
          </div>
          <div className="text-5xl font-mono font-bold tracking-wider">
            {mins}:{secs}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-xs font-medium"
            >
              {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {running ? 'Tạm dừng' : 'Bắt đầu'}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(25 * 60);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              25:00
            </button>
          </div>
        </div>

        {/* Random Picker */}
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Dices className="h-4 w-4 text-amber-400" />
            Quay số / Chọn ngẫu nhiên
          </div>
          <textarea
            rows={4}
            value={itemsText}
            onChange={(e) => setItemsText(e.target.value)}
            placeholder="Mỗi lựa chọn 1 dòng..."
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent p-2.5 text-xs focus:outline-none focus:border-indigo-500"
          />
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={pickRandom}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 text-zinc-950 px-4 py-2 text-xs font-semibold hover:bg-amber-400"
            >
              <Dices className="h-3.5 w-3.5" />
              Quay ngay!
            </button>
            {winner && (
              <div className="text-sm font-semibold text-emerald-400">
                Kết quả: {winner}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
