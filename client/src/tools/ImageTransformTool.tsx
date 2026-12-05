import React, { useRef, useState } from 'react';
import { Download, FlipHorizontal, Maximize2, RotateCw, Upload } from 'lucide-react';

export const ImageTransformTool: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [width, setWidth] = useState(800);
  const [height, setHeight] = useState(600);
  const [rotate, setRotate] = useState(0);
  const [flipX, setFlipX] = useState(false);

  const draw = (img: HTMLImageElement, w: number, h: number, rot: number, flip: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const isSwapped = rot % 180 !== 0;
    canvas.width = isSwapped ? h : w;
    canvas.height = isSwapped ? w : h;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.scale(flip ? -1 : 1, 1);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        setImgObj(img);
        setWidth(img.width);
        setHeight(img.height);
        setRotate(0);
        setFlipX(false);
        draw(img, img.width, img.height, 0, false);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const updateTransform = (w: number, h: number, rot: number, flip: boolean) => {
    setWidth(w);
    setHeight(h);
    setRotate(rot);
    setFlipX(flip);
    if (imgObj) draw(imgObj, w, h, rot, flip);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `kodexi-resized-${width}x${height}.png`;
    a.click();
  };

  return (
    <div className="bento-card p-6 space-y-5">
      <div className="flex items-center gap-2">
        <Maximize2 className="h-5 w-5 text-indigo-400" />
        <h2 className="text-lg font-semibold">Resize, Xoay & Lật ảnh (100% Client-Side)</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-6 cursor-pointer hover:border-indigo-500 text-xs font-medium">
            <Upload className="h-4 w-4 text-indigo-400" />
            Chọn ảnh cần chỉnh sửa
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Rộng (px)</label>
              <input
                type="number"
                min={1}
                value={width}
                onChange={(e) => updateTransform(Number(e.target.value), height, rotate, flipX)}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Cao (px)</label>
              <input
                type="number"
                min={1}
                value={height}
                onChange={(e) => updateTransform(width, Number(e.target.value), rotate, flipX)}
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-sm font-mono"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => updateTransform(width, height, (rotate + 90) % 360, flipX)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Xoay 90° ({rotate}°)
            </button>
            <button
              type="button"
              onClick={() => updateTransform(width, height, rotate, !flipX)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs font-medium"
            >
              <FlipHorizontal className="h-3.5 w-3.5" />
              Lật ngang
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 p-4 bg-zinc-100/50 dark:bg-zinc-950/50">
          <canvas ref={canvasRef} className="max-h-64 max-w-full rounded border border-zinc-200 dark:border-zinc-800" />
          {imgObj && (
            <button
              type="button"
              onClick={handleDownload}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-xs font-medium"
            >
              <Download className="h-4 w-4" />
              Tải ảnh đã chỉnh sửa
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
