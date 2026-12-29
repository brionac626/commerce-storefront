import type { MetadataRoute } from 'next';
import { fetchCategories, fetchProducts } from '@/api/server';
import { getRuntimeBrandConfig } from '@/config/brand';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const brand = getRuntimeBrandConfig();
  const base = brand.siteUrl.replace(/\/+$/, '');
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: `${base}/products`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
  ];

  const [categories, productList] = await Promise.all([
    fetchCategories(),
    fetchProducts({ pageSize: 50 }),
  ]);

  for (const cat of categories) {
    entries.push({
      url: `${base}/products?category=${encodeURIComponent(cat.slug)}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.7,
    });
  }

  for (const product of productList.items) {
    entries.push({
      url: `${base}/products/${encodeURIComponent(product.slug)}`,
      lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }

  return entries;
}
