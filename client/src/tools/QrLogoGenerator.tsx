import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ImagePlus, QrCode, RefreshCw, Trash2 } from 'lucide-react';

type EccLevel = 'L' | 'M' | 'Q' | 'H';

export const QrLogoGenerator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [text, setText] = useState('https://kodexi.dev/tools/tao-ma-qr-gan-logo');
  const [fgColor, setFgColor] = useState('#18181b');
  const [bgColor, setBgColor] = useState('#ffffff');
  const [size, setSize] = useState(512);
  const [ecc, setEcc] = useState<EccLevel>('H');
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(null);
  const [logoScale, setLogoScale] = useState(0.22);
  const [copiedSvg, setCopiedSvg] = useState(false);

  useEffect(() => {
    const renderQR = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const value = text.trim() || 'https://kodexi.dev';

      await QRCode.toCanvas(canvas, value, {
        width: size,
        margin: 2,
        errorCorrectionLevel: ecc,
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
          const pad = Math.max(6, Math.round(size * 0.018));

          ctx.fillStyle = bgColor;
          ctx.beginPath();
          ctx.roundRect(x - pad, y - pad, logoSize + pad * 2, logoSize + pad * 2, 12);
          ctx.fill();

          ctx.drawImage(img, x, y, logoSize, logoSize);
        };
        img.src = logoDataUrl;
      }
    };

    renderQR();
  }, [text, fgColor, bgColor, size, ecc, logoDataUrl, logoScale]);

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
    a.download = `kodexi-qr-${size}px-${Date.now()}.png`;
    a.click();
  };

  const handleCopySvg = async () => {
    const value = text.trim() || 'https://kodexi.dev';
    const svg = await QRCode.toString(value, {
      type: 'svg',
      width: size,
      margin: 2,
      errorCorrectionLevel: ecc,
      color: {
        dark: fgColor,
        light: bgColor,
      },
    });
    await navigator.clipboard.writeText(svg);
    setCopiedSvg(true);
    setTimeout(() => setCopiedSvg(false), 1600);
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Mức sửa lỗi (ECC)</label>
              <select
                value={ecc}
                onChange={(e) => setEcc(e.target.value as EccLevel)}
                className="admin-input"
              >
                <option value="H">High (30%) — Khuyên dùng cho Logo</option>
                <option value="Q">Quartile (25%) — Cân bằng mật độ</option>
                <option value="M">Medium (15%) — QR tiêu chuẩn</option>
                <option value="L">Low (7%) — Tối giản cho text dài</option>
              </select>
            </div>

            <div>
              <label className="admin-label">Kích thước xuất</label>
              <select
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                className="admin-input"
              >
                <option value={320}>320 × 320 px (PNG)</option>
                <option value={512}>512 × 512 px (PNG)</option>
                <option value={1024}>1024 × 1024 px (PNG)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Màu mã QR</label>
              <div className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] px-3 py-2">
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
              <label className="admin-label">Màu nền</label>
              <div className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-white/[0.1] bg-zinc-50/70 dark:bg-[#0B0B11] px-3 py-2">
                <input
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-5 w-5 cursor-pointer bg-transparent border-0"
                />
                <span className="text-xs font-mono">{bgColor}</span>
              </div>
            </div>
          </div>

          <div className="pt-1">
            <label className="admin-label">Logo ở giữa (PNG/JPG/SVG)</label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-zinc-200 dark:border-white/[0.1] px-3.5 py-2 text-xs font-medium hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors">
                <ImagePlus className="h-4 w-4 text-amber-600 dark:text-[#D4AF37]" />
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
                      className="w-24 accent-amber-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setLogoDataUrl(null)}
                    className="inline-flex items-center gap-1 rounded-xl border border-red-500/30 px-2.5 py-1.5 text-xs text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Xóa logo
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={handleDownload}
              className="gold-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs sm:text-sm font-semibold"
            >
              <Download className="h-4 w-4" />
              Tải xuống PNG {size}px
            </button>
            <button
              type="button"
              onClick={handleCopySvg}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.12] px-4 py-2.5 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:border-amber-600/40 dark:hover:border-[#D4AF37]/40 transition-colors"
            >
              {copiedSvg ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copiedSvg ? 'Đã chép SVG' : 'Sao chép SVG'}
            </button>
            <button
              type="button"
              onClick={() => {
                setText('https://kodexi.dev/tools/tao-ma-qr-gan-logo');
                setFgColor('#18181b');
                setBgColor('#ffffff');
                setEcc('H');
                setSize(512);
                setLogoDataUrl(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.1] px-3.5 py-2.5 text-xs sm:text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center justify-center rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] p-6 bg-zinc-100/70 dark:bg-[#0B0B11]/90">
          <div className="rounded-2xl bg-white p-3 shadow-lg">
            <canvas ref={canvasRef} className="w-56 h-56 sm:w-64 sm:h-64 rounded-lg block" />
          </div>
          <p className="mt-3 text-xs font-mono text-zinc-500 dark:text-zinc-400">
            Xem trước trực tiếp · Sẵn sàng quét ({size}×{size}px)
          </p>
        </div>
      </div>
    </div>
  );
};
