import { describe, expect, it } from 'vitest';
import {
  computeGuestSubtotal,
  incrementGuestItem,
  removeGuestItem,
  toMergePayload,
  upsertGuestItem,
  type GuestCartItem,
} from './cart-utils';

const baseItem: GuestCartItem = {
  skuId: 'sku-1',
  productSlug: 'heavyweight-organic-tee',
  productTitle: '重磅有機棉短袖上衣',
  skuCode: 'TEE-BLK-M',
  attributes: { color: '曜石黑', size: 'M' },
  imageUrl: '/images/heavyweight-organic-tee.jpg',
  unitPrice: { amountMinor: 1280, currency: 'TWD' },
  quantity: 2,
  maxStock: 5,
};

describe('guest cart utils', () => {
  it('increments existing SKU and caps quantity at maxStock', () => {
    const step1 = incrementGuestItem([], baseItem);
    expect(step1).toHaveLength(1);
    expect(step1[0].quantity).toBe(2);

    const step2 = incrementGuestItem(step1, { ...baseItem, quantity: 4 });
    expect(step2[0].quantity).toBe(5);
  });

  it('removes item when updated to 0 or explicitly removed', () => {
    expect(upsertGuestItem([baseItem], { ...baseItem, quantity: 0 })).toEqual([]);
    expect(removeGuestItem([baseItem], 'sku-1')).toEqual([]);
  });

  it('computes subtotal and merge payload accurately', () => {
    const items: GuestCartItem[] = [
      baseItem,
      {
        ...baseItem,
        skuId: 'sku-2',
        unitPrice: { amountMinor: 880, currency: 'TWD' },
        quantity: 1,
      },
    ];
    expect(computeGuestSubtotal(items)).toEqual({
      amountMinor: 1280 * 2 + 880,
      currency: 'TWD',
    });
    expect(toMergePayload(items)).toEqual([
      { skuId: 'sku-1', quantity: 2 },
      { skuId: 'sku-2', quantity: 1 },
    ]);
  });
});
