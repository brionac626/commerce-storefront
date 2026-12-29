import type { MetadataRoute } from 'next';
import { getRuntimeBrandConfig } from '@/config/brand';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const brand = getRuntimeBrandConfig();
  const base = brand.siteUrl.replace(/\/+$/, '');
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/products'],
        disallow: ['/checkout', '/account', '/api/'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
