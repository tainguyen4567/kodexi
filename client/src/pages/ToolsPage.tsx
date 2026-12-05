import React, { useEffect, useState } from 'react';
import { Braces, CreditCard, Image as ImageIcon, QrCode, Wrench } from 'lucide-react';
import { QrLogoGenerator } from '../tools/QrLogoGenerator';
import { WebpCompressor } from '../tools/WebpCompressor';
import { JsonSqlFormatter } from '../tools/JsonSqlFormatter';
import { VietQrGenerator } from '../tools/VietQrGenerator';
import { affiliateService } from '../services/affiliateService';
import { AffiliateLink } from '../types';
import { AffiliateBanner } from '../components/blog/AffiliateBanner';
import { CoffeeDonateBar } from '../components/monetization/CoffeeDonateBar';
import { AdSlot } from '../components/monetization/AdSlot';

type ToolId = 'qr' | 'webp' | 'formatter' | 'vietqr';

const TOOLS: { id: ToolId; name: string; desc: string; icon: React.ReactNode }[] = [
  {
    id: 'qr',
    name: 'QR gắn Logo',
    desc: 'Tạo QR tùy chỉnh màu & chèn logo',
    icon: <QrCode className="h-4 w-4 text-indigo-400" />,
  },
  {
    id: 'webp',
    name: 'Nén ảnh WebP',
    desc: 'Giảm dung lượng ảnh giữ nguyên nét',
    icon: <ImageIcon className="h-4 w-4 text-emerald-400" />,
  },
  {
    id: 'formatter',
    name: 'JSON / SQL Format',
    desc: 'Format, validate & minify code',
    icon: <Braces className="h-4 w-4 text-amber-400" />,
  },
  {
    id: 'vietqr',
    name: 'Tạo mã VietQR',
    desc: 'Tạo QR chuyển khoản ngân hàng nhanh',
    icon: <CreditCard className="h-4 w-4 text-blue-400" />,
  },
];

export const ToolsPage: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolId>('qr');
  const [affiliates, setAffiliates] = useState<AffiliateLink[]>([]);

  useEffect(() => {
    affiliateService.listPublic().then((data) => setAffiliates(data.slice(0, 2))).catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Wrench className="h-6 w-6 text-emerald-400" />
          Free Client-Side Web Tools
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
          Xử lý 100% trên trình duyệt — dữ liệu của bạn không bao giờ rời khỏi máy.
        </p>
      </div>

      {/* Tool Selector Bento Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {TOOLS.map((tool) => {
          const isActive = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => setActiveTool(tool.id)}
              className={`text-left rounded-xl border p-4 transition-all ${
                isActive
                  ? 'border-indigo-500 bg-indigo-500/5 dark:bg-indigo-500/10'
                  : 'border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/50 hover:border-zinc-300 dark:hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center gap-2 font-medium text-sm">
                {tool.icon}
                <span>{tool.name}</span>
              </div>
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                {tool.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Tool */}
      <div>
        {activeTool === 'qr' && <QrLogoGenerator />}
        {activeTool === 'webp' && <WebpCompressor />}
        {activeTool === 'formatter' && <JsonSqlFormatter />}
        {activeTool === 'vietqr' && <VietQrGenerator />}
      </div>

      {/* Donate VietQR */}
      <CoffeeDonateBar />

      {affiliates.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Công cụ & Hạ tầng khuyên dùng (Sponsor)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {affiliates.map((aff) => (
              <AffiliateBanner
                key={aff.id}
                code={aff.code}
                name={aff.name}
                description={aff.description}
                category={aff.category}
              />
            ))}
          </div>
        </div>
      )}

      {/* AdSense Slot */}
      <AdSlot label="Kodexi Tools Sponsor" />
    </div>
  );
};
