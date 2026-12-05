import React, { useEffect } from 'react';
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
  const clientId = import.meta.env.VITE_ADSENSE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;

    const scriptId = 'kodexi-adsense-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore AdSense push errors in dev
    }
  }, [clientId]);

  if (!clientId) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800/80 px-4 py-3 flex items-center justify-between text-xs text-zinc-500">
        <div className="flex items-center gap-2">
          <Megaphone className="h-3.5 w-3.5 text-zinc-400" />
          <span>{label} — Sẵn sàng gắn Google AdSense (`VITE_ADSENSE_CLIENT_ID`)</span>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">AD</span>
      </div>
    );
  }

  return (
    <div className="bento-card p-2 overflow-hidden text-center">
      <ins
        className="adsbygoogle block"
        data-ad-client={clientId}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
};
