import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Crop, Move, RotateCcw, X, ZoomIn, ZoomOut } from 'lucide-react';

interface ImageCropModalProps {
  file: File;
  mode: 'avatar' | 'cover';
  onCancel: () => void;
  onConfirm: (croppedFile: File) => void;
}

export const ImageCropModal: React.FC<ImageCropModalProps> = ({
  file,
  mode,
  onCancel,
  onConfirm,
}) => {
  const isAvatar = mode === 'avatar';
  // Desktop preview box dimensions; responsive scaled via CSS aspect-ratio if smaller viewport
  const frameWidth = isAvatar ? 300 : 560;
  const frameHeight = isAvatar ? 300 : 175; // 16:5 ratio matching profile banner cleanly

  const [imageUrl, setImageUrl] = useState('');
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [exporting, setExporting] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const baseScale = useMemo(() => {
    if (!naturalSize.width || !naturalSize.height) return 1;
    return Math.max(frameWidth / naturalSize.width, frameHeight / naturalSize.height);
  }, [naturalSize, frameWidth, frameHeight]);

  const totalScale = baseScale * zoom;

  const clampOffset = (x: number, y: number, nextScale = totalScale) => {
    if (!naturalSize.width || !naturalSize.height) return { x: 0, y: 0 };
    const renderedW = naturalSize.width * nextScale;
    const renderedH = naturalSize.height * nextScale;
    const maxX = Math.max(0, (renderedW - frameWidth) / 2);
    const maxY = Math.max(0, (renderedH - frameHeight) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  };

  useEffect(() => {
    setOffset((prev) => clampOffset(prev.x, prev.y, totalScale));
  }, [totalScale]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset(clampOffset(dragRef.current.originX + dx, dragRef.current.originY + dy));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleConfirm = async () => {
    const img = imgRef.current;
    if (!img || !naturalSize.width) return;

    setExporting(true);
    try {
      const outWidth = isAvatar ? 512 : 1600;
      const outHeight = isAvatar ? 512 : 500; // exact 16:5 banner export
      const ratio = outWidth / frameWidth;

      const canvas = document.createElement('canvas');
      canvas.width = outWidth;
      canvas.height = outHeight;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const drawW = naturalSize.width * totalScale * ratio;
      const drawH = naturalSize.height * totalScale * ratio;
      const drawX = (outWidth - drawW) / 2 + offset.x * ratio;
      const drawY = (outHeight - drawH) / 2 + offset.y * ratio;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, drawX, drawY, drawW, drawH);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/webp', 0.92)
      );

      if (!blob) return;
      const cleanName = file.name.replace(/\.[^.]+$/, '') || mode;
      const croppedFile = new File([blob], `${cleanName}-${mode}.webp`, {
        type: 'image/webp',
      });
      onConfirm(croppedFile);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="bento-card w-full max-w-2xl p-5 sm:p-6 space-y-5 bg-white dark:bg-[#111118] border-amber-600/30 dark:border-[#D4AF37]/30 shadow-2xl">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-600/30 dark:border-[#D4AF37]/30 bg-amber-500/10 dark:bg-[#D4AF37]/15 text-amber-700 dark:text-[#F3E5AB]">
              <Crop className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-serif text-lg sm:text-xl font-semibold">
                {isAvatar ? 'Canh chỉnh & Cắt Ảnh đại diện' : 'Canh chỉnh & Cắt Ảnh bìa'}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Kéo ảnh để căn tâm và trượt thanh phóng to/thu nhỏ cho vừa khung.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng cửa sổ cắt ảnh"
            className="rounded-full p-1.5 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Crop Viewport */}
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-200 dark:border-white/[0.08] bg-zinc-100/80 dark:bg-[#07070B] p-4 sm:p-6 overflow-hidden">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: `${frameWidth}px`, height: `${frameHeight}px`, maxWidth: '100%' }}
            className={`relative select-none touch-none cursor-grab active:cursor-grabbing overflow-hidden border-2 border-[#D4AF37] shadow-[0_0_0_9999px_rgba(0,0,0,0.45)] ${
              isAvatar ? 'rounded-full' : 'rounded-xl'
            }`}
          >
            {imageUrl && (
              <img
                ref={imgRef}
                src={imageUrl}
                alt="Xem trước vùng cắt"
                draggable={false}
                onLoad={(e) => {
                  const target = e.currentTarget;
                  setNaturalSize({ width: target.naturalWidth, height: target.naturalHeight });
                  setZoom(1);
                  setOffset({ x: 0, y: 0 });
                }}
                style={{
                  width: naturalSize.width ? `${naturalSize.width * totalScale}px` : 'auto',
                  height: naturalSize.height ? `${naturalSize.height * totalScale}px` : 'auto',
                  maxWidth: 'none',
                  maxHeight: 'none',
                  transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
                }}
                className="absolute left-1/2 top-1/2 pointer-events-none select-none"
              />
            )}

            {/* Subtle alignment guide lines */}
            <div className="pointer-events-none absolute inset-0 border border-white/25" />
          </div>

          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <Move className="h-3.5 w-3.5 text-amber-700 dark:text-[#D4AF37]" />
            Kéo trực tiếp lên ảnh để di chuyển vị trí
          </p>
        </div>

        {/* Zoom Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <ZoomOut className="h-4 w-4 text-zinc-400 shrink-0" />
            <input
              type="range"
              min={1}
              max={3}
              step={0.02}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-[#D4AF37] cursor-pointer"
            />
            <ZoomIn className="h-4 w-4 text-zinc-400 shrink-0" />
            <span className="font-mono text-xs text-zinc-500 w-11 text-right">
              {zoom.toFixed(1)}x
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setOffset({ x: 0, y: 0 });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-white/[0.1] px-3.5 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Đặt lại
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-zinc-200 dark:border-white/[0.1] px-3.5 py-2 text-xs font-medium text-zinc-600 dark:text-zinc-300"
            >
              Hủy
            </button>
            <button
              type="button"
              disabled={exporting || !naturalSize.width}
              onClick={handleConfirm}
              className="gold-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold disabled:opacity-50"
            >
              <Check className="h-4 w-4" />
              {exporting ? 'Đang xử lý...' : 'Cắt & Tải lên'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
