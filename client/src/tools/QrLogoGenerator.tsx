import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Download, ImagePlus, QrCode, RefreshCw, Trash2 } from 'lucide-react';

export const QrLogoGenerator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [text, setText] = useState('https://kodexi.dev');
  const [fgColor, setFgColor] = useState('#18181b');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [size, setSize] = useState(320);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoScale, setLogoScale] = useState(0.22);

  useEffect(() => {
    const renderQR = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const value = text.trim() || 'https://kodexi.dev';

      await QRCode.toCanvas(canvas, value, {
        width: size,
        margin: 2,
        errorCorrectionLevel: 'H',
        color: {
          dark: fgColor,
          light: bgColor,
        },
      });

      if (logoDataUrl) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const img = new Image();
        img.onload = () => {
          const logoSize = size * logoScale;
          const x = (size - logoSize) / 2;
          const y = (size - logoSize) / 2;
          const pad = 6;

          ctx.fillStyle = bgColor;
          ctx.beginPath();
          ctx.roundRect(x - pad, y - pad, logoSize + pad * 2, logoSize + pad * 2, 10);
          ctx.fill();

          ctx.drawImage(img, x, y, logoSize, logoSize);
        };
        img.src = logoDataUrl;
      }
    };

    renderQR();
  }, [text, fgColor, bgColor, size, logoDataUrl, logoScale]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoDataUrl(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `kodexi-qr-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="bento-card p-6 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-600/35 dark:border-[#D4AF37]/35 bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-700 dark:text-[#F3E5AB]">
            <QrCode className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-semibold">
              QR gắn Logo — Độ phân giải cao
            </h2>
            <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
              Tạo mã QR tùy chỉnh màu sắc và chèn logo thương hiệu trực tiếp bằng Canvas API.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-emerald-600/30 dark:border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-mono text-emerald-700 dark:text-emerald-400">
          0đ · Client-Side
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div>
            <label className="admin-label">
              URL hoặc Nội dung văn bản
            </label>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="https://..."
              className="admin-input"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                Màu mã QR
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5">
                <input
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-5 w-5 cursor-pointer bg-transparent border-0"
                />
                <span className="text-xs font-mono">{fgColor}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                Màu nền
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-2.5 py-1.5">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-5 w-5 cursor-pointer bg-transparent border-0"
                />
                <span className="text-xs font-mono">{bgColor}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                Kích thước ({size}px)
              </label>
              <input
                type="range"
                min={200}
                max={512}
                step={16}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="w-full accent-indigo-500 mt-2"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
              Logo ở giữa (PNG/JPG/SVG)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors">
                <ImagePlus className="h-4 w-4 text-indigo-400" />
                Chọn ảnh Logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>

              {logoDataUrl && (
                <>
                  <div className="flex items-center gap-2 text-xs text-zinc-500">
                    <span>Cỡ logo:</span>
                    <input
                      type="range"
                      min={0.14}
                      max={0.28}
                      step={0.02}
                      value={logoScale}
                      onChange={(e) => setLogoScale(Number(e.target.value))}
                      className="w-24 accent-indigo-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setLogoDataUrl(null)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Xóa logo
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-6 bg-zinc-100/70 dark:bg-[#0B0B11]/90">
          <canvas ref={canvasRef} className="max-w-full rounded-xl shadow-md" />
          <p className="mt-3 text-xs font-mono text-zinc-500 dark:text-zinc-400">
            Xem trước trực tiếp · Sẵn sàng quét
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              className="gold-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              Tải ảnh PNG ({size}px)
            </button>
            <button
              type="button"
              onClick={() => {
                setText('https://kodexi.dev');
                setFgColor('#18181b');
                setBgColor('#ffffff');
                setLogoDataUrl(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.1] px-3.5 py-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
