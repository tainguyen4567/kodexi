import React, { useEffect, useRef } from 'react';
import { Megaphone } from 'lucide-react';

interface AdSlotProps {
  slotId?: string;
  label?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export const AdSlot: React.FC<AdSlotProps> = ({
  slotId = '0000000000',
  label = 'Sponsored / Ad Space',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const adsenseClientId = import.meta.env.VITE_ADSENSE_CLIENT_ID;
  const adsterraScriptSrc = import.meta.env.VITE_ADSTERRA_SCRIPT_SRC;
  const adsterraContainerId = import.meta.env.VITE_ADSTERRA_CONTAINER_ID;

  useEffect(() => {
    if (!adsenseClientId) return;

    const scriptId = 'kodexi-adsense-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore AdSense push errors in dev
    }
  }, [adsenseClientId]);

  useEffect(() => {
    if (!adsterraScriptSrc || !containerRef.current) return;

    const existing = containerRef.current.querySelector('script[data-adsterra="true"]');
    if (existing) return;

    const script = document.createElement('script');
    script.async = true;
    script.setAttribute('data-cfasync', 'false');
    script.setAttribute('data-adsterra', 'true');
    script.src = adsterraScriptSrc;
    containerRef.current.appendChild(script);
  }, [adsterraScriptSrc]);

  if (adsterraScriptSrc && adsterraContainerId) {
    return (
      <div ref={containerRef} className="bento-card p-3 overflow-hidden text-center">
        <div id={adsterraContainerId} />
      </div>
    );
  }

  if (adsenseClientId) {
    return (
      <div className="bento-card p-2 overflow-hidden text-center">
        <ins
          className="adsbygoogle block"
          data-ad-client={adsenseClientId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-white/[0.1] bg-zinc-50/60 dark:bg-[#0B0B11]/60 px-4 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
      <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider">
        <Megaphone className="h-3.5 w-3.5 text-amber-700 dark:text-[#D4AF37]" />
        <span>ADSLOT · {label}</span>
      </div>
      <span className="text-xs text-zinc-500 dark:text-zinc-400">
        Vị trí dành cho đối tác công nghệ Việt Nam
      </span>
    </div>
  );
};
