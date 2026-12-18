import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Download, ExternalLink, Lock, Mail } from 'lucide-react';
import { productService } from '../services/productService';
import { subscriberService } from '../services/subscriberService';
import { affiliateService } from '../services/affiliateService';
import { AffiliateLink, Product } from '../types';
import { formatVND } from '../utils/format';
import { AffiliateBanner } from '../components/blog/AffiliateBanner';
import { SeoHead } from '../components/common/SeoHead';
import { DetailPageSkeleton } from '../components/common/Skeleton';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const cachedProduct = slug ? productService.getCachedBySlug(slug) : null;
  const cachedAffiliates = affiliateService.getCachedPublic();
  const [product, setProduct] = useState<Product | null>(cachedProduct);
  const [sponsor, setSponsor] = useState<AffiliateLink | null>(cachedAffiliates?.[0] ?? null);
  const [loading, setLoading] = useState(!cachedProduct);
  const [email, setEmail] = useState('');
  const [leadSent, setLeadSent] = useState(false);

  useEffect(() => {
    if (!slug) return;
    const preCached = productService.getCachedBySlug(slug);
    setProduct(preCached);
    setLoading(!preCached);

    productService
      .getBySlug(slug, setProduct)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
    affiliateService
      .listPublic((list) => setSponsor(list[0] || null))
      .then((list) => setSponsor(list[0] || null))
      .catch(() => {});
  }, [slug]);

  const handleLeadMagnet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !email.trim()) return;
    await subscriberService.subscribe(email.trim(), 'LEAD_MAGNET', product.id);
    setLeadSent(true);
  };

  if (loading) return <DetailPageSkeleton maxWidthClass="max-w-4xl" />;
  if (!product) return <div className="text-sm text-red-400">Không tìm thấy sản phẩm.</div>;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <SeoHead
        title={product.title}
        description={product.tagline || product.description.slice(0, 155)}
        path={`/store/${product.slug}`}
        image={product.thumbnailUrl || undefined}
      />
      <Link to="/store" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
        <ArrowLeft className="h-4 w-4" />
        Quay lại Store
      </Link>

      <div className="bento-card p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-zinc-500">Version {product.version}</span>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold mt-1">{product.title}</h1>
            {product.tagline && (
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-2">{product.tagline}</p>
            )}
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-amber-700 dark:text-[#F3E5AB]">{formatVND(product.price)}</div>
            {product.originalPrice && product.originalPrice > product.price && (
              <div className="text-xs text-zinc-500 line-through">
                {formatVND(product.originalPrice)}
              </div>
            )}
          </div>
        </div>

        {product.thumbnailUrl && (
          <div className="overflow-hidden rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-900/40">
            <img
              src={product.thumbnailUrl}
              alt={product.title}
              onError={(e) => {
                e.currentTarget.parentElement!.style.display = 'none';
              }}
              className="w-full max-h-72 sm:max-h-80 object-cover"
            />
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {product.techStack.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-zinc-200 dark:border-zinc-800 px-2.5 py-1 text-xs font-mono"
            >
              {tech}
            </span>
          ))}
        </div>

        <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300 whitespace-pre-line">
          {product.description}
        </p>

        {product.features.length > 0 && (
          <div className="space-y-2 pt-2">
            <h3 className="text-sm font-semibold">Tính năng nổi bật</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {product.features.map((feat, idx) => (
                <li key={idx} className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                  {feat}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="border-t border-zinc-200 dark:border-zinc-800 pt-6 flex flex-wrap items-center justify-between gap-4">
          {product.price === 0 ? (
            leadSent ? (
              <div className="flex flex-wrap items-center gap-3 text-sm text-emerald-400">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Đã ghi nhận email!
                </span>
                {product.downloadUrl ? (
                  <a
                    href={product.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 text-xs font-medium"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Tải Source Code ngay (.zip)
                  </a>
                ) : (
                  <span className="text-xs text-zinc-400">
                    Hệ thống sẽ gửi link tải về hộp thư của bạn.
                  </span>
                )}
              </div>
            ) : (
              <form onSubmit={handleLeadMagnet} className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Nhập email để nhận link tải 0đ..."
                  className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-2 text-xs w-64 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 text-white px-4 py-2 text-xs font-medium hover:bg-emerald-500"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Nhận Source Code 0đ
                </button>
              </form>
            )
          ) : (
            <div className="inline-flex items-center gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs text-indigo-400">
              <Lock className="h-4 w-4" />
              Thanh toán tự động VietQR & Presigned URL 24h sẽ kích hoạt ở Chu trình 2.
            </div>
          )}

          {product.previewUrl && (
            <a
              href={product.previewUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 px-3 py-2 text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800/60"
            >
              Live Demo
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>

      {sponsor && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-zinc-500">Hạ tầng khuyên dùng để deploy project này:</p>
          <AffiliateBanner
            code={sponsor.code}
            name={sponsor.name}
            description={sponsor.description}
            category={sponsor.category}
          />
        </div>
      )}
    </div>
  );
};
