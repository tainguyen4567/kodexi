import React, { useEffect, useState } from 'react';
import { Wrench } from 'lucide-react';
import { QrLogoGenerator } from '../tools/QrLogoGenerator';
import { affiliateService } from '../services/affiliateService';
import { AffiliateLink } from '../types';
import { AffiliateBanner } from '../components/blog/AffiliateBanner';

export const ToolsPage: React.FC = () => {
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

      <QrLogoGenerator />

      {affiliates.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Công cụ & Hạ tầng khuyên dùng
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
    </div>
  );
};
