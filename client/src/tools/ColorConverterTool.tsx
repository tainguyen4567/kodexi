import React, { useMemo, useState } from 'react';
import { Check, Copy, Palette } from 'lucide-react';

const hexToRgb = (hex: string) => {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
};

const rgbToHsl = (r: number, g: number, b: number) => {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
};

export const ColorConverterTool: React.FC = () => {
  const [hex1, setHex1] = useState('#6366f1');
  const [hex2, setHex2] = useState('#10b981');
  const [angle, setAngle] = useState(135);
  const [copied, setCopied] = useState(false);

  const info = useMemo(() => {
    const rgb = hexToRgb(hex1);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    return {
      rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
      hsl: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
      gradient: `linear-gradient(${angle}deg, ${hex1}, ${hex2})`,
    };
  }, [hex1, hex2, angle]);

  const copyCss = async (value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="bento-card p-6 space-y-5">
      <div className="flex items-center gap-2">
        <Palette className="h-5 w-5 text-indigo-400" />
        <h2 className="text-lg font-semibold">Chuyển màu HEX ↔ RGB ↔ HSL & CSS Gradient</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3 flex items-center gap-3">
          <input type="color" value={hex1} onChange={(e) => setHex1(e.target.value)} className="h-9 w-9 bg-transparent border-0 cursor-pointer" />
          <div>
            <p className="text-[11px] text-zinc-500">Màu chính (HEX)</p>
            <p className="text-sm font-mono font-medium">{hex1}</p>
          </div>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3 flex items-center gap-3">
          <input type="color" value={hex2} onChange={(e) => setHex2(e.target.value)} className="h-9 w-9 bg-transparent border-0 cursor-pointer" />
          <div>
            <p className="text-[11px] text-zinc-500">Màu phụ Gradient</p>
            <p className="text-sm font-mono font-medium">{hex2}</p>
          </div>
        </div>
        <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-3">
          <p className="text-[11px] text-zinc-500 mb-1">Góc Gradient ({angle}°)</p>
          <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-indigo-500" />
        </div>
      </div>

      <div className="h-24 w-full rounded-xl border border-zinc-200 dark:border-zinc-800" style={{ background: info.gradient }} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
        {[info.rgb, info.hsl, `background: ${info.gradient};`].map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => copyCss(val)}
            className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-left hover:border-indigo-500 transition-colors"
          >
            <span className="truncate">{val}</span>
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" /> : <Copy className="h-3.5 w-3.5 text-zinc-400 shrink-0" />}
          </button>
        ))}
      </div>
    </div>
  );
};
