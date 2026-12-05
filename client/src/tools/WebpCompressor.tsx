import React, { useState } from 'react';
import { Download, Image as ImageIcon, Upload } from 'lucide-react';

interface CompressedResult {
  url: string;
  originalSize: number;
  compressedSize: number;
  fileName: string;
}

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const WebpCompressor: React.FC = () => {
  const [quality, setQuality] = useState(0.8);
  const [result, setResult] = useState<CompressedResult | null>(null);
  const [sourceFile, setSourceFile] = useState<File | null>(null);

  const compressImage = (file: File, q: number) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (!blob) return;
            const url = URL.createObjectURL(blob);
            const baseName = file.name.replace(/\.[^/.]+$/, '');
            setResult({
              url,
              originalSize: file.size,
              compressedSize: blob.size,
              fileName: `${baseName}.webp`,
            });
          },
          'image/webp',
          q
        );
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSourceFile(file);
    compressImage(file, quality);
  };

  const handleQualityChange = (newQ: number) => {
    setQuality(newQ);
    if (sourceFile) {
      compressImage(sourceFile, newQ);
    }
  };

  const savedPercent = result
    ? Math.max(0, Math.round(((result.originalSize - result.compressedSize) / result.originalSize) * 100))
    : 0;

  return (
    <div className="bento-card p-6 space-y-6">
      <div className="flex items-center gap-2">
        <ImageIcon className="h-5 w-5 text-emerald-400" />
        <h2 className="text-lg font-semibold">Nén & Chuyển ảnh sang WebP (100% Client-Side)</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-4">
          <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-8 cursor-pointer hover:border-indigo-500 transition-colors">
            <Upload className="h-7 w-7 text-zinc-400 mb-2" />
            <span className="text-sm font-medium">Chọn ảnh PNG / JPG / JPEG</span>
            <span className="text-xs text-zinc-500 mt-1">Ảnh được nén trực tiếp trên trình duyệt</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>

          <div>
            <label className="block text-xs font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
              Chất lượng WebP: {Math.round(quality * 100)}%
            </label>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={quality}
              onChange={(e) => handleQualityChange(Number(e.target.value))}
              className="w-full accent-emerald-500"
            />
          </div>
        </div>

        <div className="lg:col-span-6">
          {result ? (
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-5 space-y-4 bg-zinc-100/50 dark:bg-zinc-950/50">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">
                  Gốc: <strong>{formatBytes(result.originalSize)}</strong> → WebP:{' '}
                  <strong className="text-emerald-400">{formatBytes(result.compressedSize)}</strong>
                </span>
                <span className="rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-emerald-400 font-medium">
                  Giảm {savedPercent}%
                </span>
              </div>

              <img
                src={result.url}
                alt="WebP preview"
                className="max-h-56 w-full object-contain rounded-lg border border-zinc-200 dark:border-zinc-800"
              />

              <a
                href={result.url}
                download={result.fileName}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-xs font-medium hover:opacity-90"
              >
                <Download className="h-4 w-4" />
                Tải {result.fileName}
              </a>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 p-10 text-center text-xs text-zinc-500">
              Chọn một bức ảnh để xem kết quả nén WebP.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
