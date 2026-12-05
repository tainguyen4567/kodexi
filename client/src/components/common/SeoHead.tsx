import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SeoHeadProps {
  title: string;
  description: string;
  path?: string;
  type?: 'website' | 'article';
  keywords?: string;
}

const SITE_URL = 'https://kodexi-vn.vercel.app';

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  path = '',
  type = 'website',
  keywords,
}) => {
  const fullTitle = title.includes('Kodexi') ? title : `${title} | Kodexi`;
  const canonicalUrl = `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`.replace(/\/+$/, '') || SITE_URL;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <link rel="canonical" href={canonicalUrl} />

      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:site_name" content="Kodexi" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
    </Helmet>
  );
};
