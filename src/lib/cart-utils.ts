import type { Money } from './format';

export interface GuestCartItem {
  skuId: string;
  productSlug: string;
  productTitle: string;
  skuCode: string;
  attributes: Record<string, string>;
  imageUrl: string | null;
  unitPrice: Money;
  quantity: number;
  maxStock: number;
}

const GUEST_CART_KEY = 'commerce_storefront_guest_cart';

export function loadGuestCart(): GuestCartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GuestCartItem =>
        Boolean(item) &&
        typeof item.skuId === 'string' &&
        typeof item.quantity === 'number' &&
        item.quantity > 0 &&
        item.unitPrice &&
        typeof item.unitPrice.amountMinor === 'number',
    );
  } catch {
    return [];
  }
}

export function saveGuestCart(items: GuestCartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota errors
  }
}

export function clearGuestCart(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(GUEST_CART_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function upsertGuestItem(
  current: GuestCartItem[],
  incoming: GuestCartItem,
): GuestCartItem[] {
  const safeQty = Math.min(Math.max(0, Math.round(incoming.quantity)), 99, Math.max(0, incoming.maxStock));
  if (safeQty === 0) {
    return current.filter((item) => item.skuId !== incoming.skuId);
  }
  const idx = current.findIndex((item) => item.skuId === incoming.skuId);
  if (idx === -1) {
    return [...current, { ...incoming, quantity: safeQty }];
  }
  const next = [...current];
  next[idx] = { ...incoming, quantity: safeQty };
  return next;
}

export function incrementGuestItem(
  current: GuestCartItem[],
  incoming: GuestCartItem,
): GuestCartItem[] {
  const existing = current.find((item) => item.skuId === incoming.skuId);
  const nextQty = (existing?.quantity ?? 0) + incoming.quantity;
  return upsertGuestItem(current, { ...incoming, quantity: nextQty });
}

export function removeGuestItem(current: GuestCartItem[], skuId: string): GuestCartItem[] {
  return current.filter((item) => item.skuId !== skuId);
}

export function computeGuestSubtotal(
  items: GuestCartItem[],
  defaultCurrency = 'TWD',
): Money {
  const currency = items[0]?.unitPrice.currency || defaultCurrency;
  const amountMinor = items.reduce((sum, item) => sum + item.unitPrice.amountMinor * item.quantity, 0);
  return { amountMinor, currency };
}

export function toMergePayload(items: GuestCartItem[]): Array<{ skuId: string; quantity: number }> {
  return items
    .filter((i) => i.quantity > 0)
    .map((i) => ({ skuId: i.skuId, quantity: Math.min(99, i.quantity) }));
}
