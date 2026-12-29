import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import { fetchProductBySlug } from '@/api/server';
import { getRuntimeBrandConfig } from '@/config/brand';
import { buildProductJsonLd, getProductImages } from '@/lib/format';
import { ProductDetailClient } from '@/components/catalog/ProductDetailClient';

export const dynamic = 'force-dynamic';

type ProductParams = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: ProductParams }): Promise<Metadata> {
  const { slug } = await params;
  const [product, brand] = await Promise.all([
    fetchProductBySlug(slug),
    Promise.resolve(getRuntimeBrandConfig()),
  ]);

  if (!product) {
    return { title: '找不到商品' };
  }

  const images = getProductImages(product);
  const desc = product.description || `${brand.name} — ${product.title}`;

  return {
    title: product.title,
    description: desc,
    openGraph: {
      title: `${product.title} | ${brand.name}`,
      description: desc,
      type: 'website',
      url: `${brand.siteUrl.replace(/\/+$/, '')}/products/${product.slug}`,
      images: images.map((src) => ({ url: src, alt: product.title })),
    },
  };
}

export default async function ProductDetailPage({ params }: { params: ProductParams }) {
  const { slug } = await params;
  const product = await fetchProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const brand = getRuntimeBrandConfig();
  const jsonLd = buildProductJsonLd(product, brand);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <nav aria-label="麵包屑導覽" className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--muted)]">
        <Link href="/" className="text-[var(--muted)] no-underline hover:text-[var(--accent)]">
          首頁
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <Link href="/products" className="text-[var(--muted)] no-underline hover:text-[var(--accent)]">
          全系列商品
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-medium text-[var(--text)]">{product.title}</span>
      </nav>

      <ProductDetailClient product={product} />
    </div>
  );
}
