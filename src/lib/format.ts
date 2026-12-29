import type { components } from '@/api/schema';
import type { BrandConfig } from '@/config/brand';

export type Money = components['schemas']['Money'];
export type OrderStatus = components['schemas']['OrderStatus'];
export type Product = components['schemas']['Product'];

const ZERO_DECIMAL_CURRENCIES = new Set(['TWD', 'JPY', 'KRW']);

const SLUG_IMAGE_FALLBACK: Record<string, string> = {
  'heavyweight-organic-tee': '/images/heavyweight-organic-tee.jpg',
  'merino-knit-cardigan': '/images/merino-knit-cardigan.jpg',
  'canvas-commuter-tote': '/images/canvas-commuter-tote.jpg',
  'minimal-leather-cardholder': '/images/minimal-leather-cardholder.jpg',
  'stoneware-pour-over-mug': '/images/stoneware-pour-over-mug.jpg',
};

export function formatMoney(money?: Money | null): string {
  if (!money) return '—';
  const currency = (money.currency || 'TWD').toUpperCase();
  const value = ZERO_DECIMAL_CURRENCIES.has(currency)
    ? money.amountMinor
    : money.amountMinor / 100;

  return new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency,
    maximumFractionDigits: ZERO_DECIMAL_CURRENCIES.has(currency) ? 0 : 2,
  }).format(value);
}

export function formatDateTime(iso?: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function extractProblemMessage(error: unknown, fallback = '操作失敗，請稍後再試'): string {
  if (error && typeof error === 'object') {
    const rec = error as { detail?: unknown; title?: unknown; message?: unknown };
    if (typeof rec.detail === 'string' && rec.detail.trim()) return rec.detail;
    if (typeof rec.title === 'string' && rec.title.trim()) return rec.title;
    if (typeof rec.message === 'string' && rec.message.trim()) return rec.message;
  }
  if (typeof error === 'string' && error.trim()) return error;
  return fallback;
}

export function getProductImages(product: Pick<Product, 'slug' | 'imageUrls'>): string[] {
  if (product.imageUrls && product.imageUrls.length > 0) {
    return product.imageUrls;
  }
  const fallback = SLUG_IMAGE_FALLBACK[product.slug];
  if (fallback) return [fallback];
  return ['/images/hero-atelier.jpg'];
}

export function getProductPriceRange(product: Pick<Product, 'skus'>): {
  min: number;
  max: number;
  currency: string;
} | null {
  const activeSkus = product.skus.filter((s) => s.isActive);
  const pool = activeSkus.length > 0 ? activeSkus : product.skus;
  if (pool.length === 0) return null;
  const currency = pool[0].price.currency;
  const prices = pool.map((s) => s.price.amountMinor);
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
    currency,
  };
}

export function getAttributeLabel(key: string): string {
  const lower = key.toLowerCase();
  if (lower === 'color') return '顏色';
  if (lower === 'size') return '尺寸';
  if (lower === 'capacity') return '容量';
  if (lower === 'material') return '材質';
  return key;
}

export function formatAttributes(attrs?: Record<string, string> | null): string {
  if (!attrs) return '';
  return Object.entries(attrs)
    .map(([, v]) => v)
    .join(' · ');
}

export type BadgeTone = 'ok' | 'warn' | 'err' | 'info' | 'neutral';

export const ORDER_STATUS_META: Record<OrderStatus, { label: string; tone: BadgeTone; icon: string }> = {
  PENDING_PAYMENT: { label: '待付款', tone: 'warn', icon: '○' },
  PAID: { label: '已付款・待出貨', tone: 'info', icon: '●' },
  SHIPPED: { label: '已出貨', tone: 'ok', icon: '▸' },
  COMPLETED: { label: '已完成', tone: 'ok', icon: '✓' },
  CANCELLED: { label: '已取消', tone: 'err', icon: '✕' },
  REFUNDING: { label: '退款處理中', tone: 'warn', icon: '↻' },
  REFUNDED: { label: '已退款', tone: 'neutral', icon: '↩' },
};

/**
 * Generates schema.org Product JSON-LD structured data for SEO.
 */
export function buildProductJsonLd(
  product: Product,
  brand: Pick<BrandConfig, 'name' | 'siteUrl'>,
) {
  const images = getProductImages(product).map((src) =>
    src.startsWith('http') ? src : `${brand.siteUrl.replace(/\/+$/, '')}${src}`,
  );
  const priceRange = getProductPriceRange(product);
  const totalStock = product.skus
    .filter((s) => s.isActive)
    .reduce((sum, s) => sum + s.stockQty, 0);
  const currency = priceRange?.currency || 'TWD';
  const toMajor = (minor: number) =>
    ZERO_DECIMAL_CURRENCIES.has(currency.toUpperCase()) ? minor : Number((minor / 100).toFixed(2));

  const url = `${brand.siteUrl.replace(/\/+$/, '')}/products/${product.slug}`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description || product.title,
    image: images,
    sku: product.skus[0]?.skuCode || product.slug,
    brand: {
      '@type': 'Brand',
      name: brand.name,
    },
    offers:
      priceRange && priceRange.min !== priceRange.max
        ? {
            '@type': 'AggregateOffer',
            url,
            priceCurrency: currency,
            lowPrice: toMajor(priceRange.min),
            highPrice: toMajor(priceRange.max),
            offerCount: product.skus.filter((s) => s.isActive).length,
            availability: totalStock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          }
        : {
            '@type': 'Offer',
            url,
            priceCurrency: currency,
            price: toMajor(priceRange?.min ?? 0),
            availability: totalStock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
          },
  };
}
