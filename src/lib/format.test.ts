import { describe, expect, it } from 'vitest';
import {
  buildProductJsonLd,
  formatMoney,
  getProductImages,
  getProductPriceRange,
  ORDER_STATUS_META,
} from './format';
import type { Product } from '@/api/server';

const sampleProduct: Product = {
  id: '01950000-0000-7000-8000-000000000001',
  slug: 'heavyweight-organic-tee',
  title: '重磅有機棉短袖上衣',
  description: '280g 精梳有機棉',
  status: 'active',
  categoryId: '01950000-0000-7000-8000-000000000002',
  imageUrls: [],
  createdAt: '2026-12-29T00:00:00Z',
  updatedAt: '2026-12-29T00:00:00Z',
  skus: [
    {
      id: 'sku-1',
      skuCode: 'TEE-BLK-M',
      attributes: { color: '曜石黑', size: 'M' },
      price: { amountMinor: 1280, currency: 'TWD' },
      stockQty: 10,
      isActive: true,
    },
    {
      id: 'sku-2',
      skuCode: 'TEE-WHT-L',
      attributes: { color: '米白', size: 'L' },
      price: { amountMinor: 1480, currency: 'TWD' },
      stockQty: 0,
      isActive: true,
    },
  ],
};

describe('storefront format helpers', () => {
  it('formats zero-decimal and two-decimal currencies accurately', () => {
    expect(formatMoney({ amountMinor: 1280, currency: 'TWD' })).toContain('1,280');
    expect(formatMoney({ amountMinor: 2599, currency: 'USD' })).toContain('25.99');
    expect(formatMoney(null)).toBe('—');
  });

  it('falls back to curated local editorial image when imageUrls is empty', () => {
    expect(getProductImages(sampleProduct)).toEqual(['/images/heavyweight-organic-tee.jpg']);
    expect(
      getProductImages({ slug: 'custom-slug', imageUrls: ['https://cdn.example/img.jpg'] }),
    ).toEqual(['https://cdn.example/img.jpg']);
  });

  it('computes min/max price range across active SKUs', () => {
    expect(getProductPriceRange(sampleProduct)).toEqual({
      min: 1280,
      max: 1480,
      currency: 'TWD',
    });
  });

  it('builds valid schema.org Product JSON-LD with AggregateOffer', () => {
    const ld = buildProductJsonLd(sampleProduct, {
      name: 'Atelier Nord',
      siteUrl: 'https://shop.example.com',
    });
    expect(ld['@context']).toBe('https://schema.org');
    expect(ld['@type']).toBe('Product');
    expect(ld.name).toBe('重磅有機棉短袖上衣');
    expect(ld.brand.name).toBe('Atelier Nord');
    expect(ld.image).toEqual(['https://shop.example.com/images/heavyweight-organic-tee.jpg']);
    expect(ld.offers['@type']).toBe('AggregateOffer');
    expect(ld.offers.availability).toBe('https://schema.org/InStock');
  });

  it('defines metadata for all order statuses', () => {
    for (const status of [
      'PENDING_PAYMENT',
      'PAID',
      'SHIPPED',
      'COMPLETED',
      'CANCELLED',
      'REFUNDING',
      'REFUNDED',
    ] as const) {
      expect(ORDER_STATUS_META[status].label.length).toBeGreaterThan(0);
    }
  });
});
