'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, mergeGuestCartApi } from '@/api/client';
import type { components } from '@/api/schema';
import {
  clearGuestCart,
  computeGuestSubtotal,
  incrementGuestItem,
  loadGuestCart,
  removeGuestItem,
  saveGuestCart,
  toMergePayload,
  upsertGuestItem,
  type GuestCartItem,
} from '@/lib/cart-utils';
import { extractProblemMessage, type Money } from '@/lib/format';
import { useAuth } from './AuthContext';
import { useBrand } from './BrandContext';
import { useToast } from '@/components/ui/toast';

type ServerCartItem = components['schemas']['CartItem'];

export interface UnifiedCartItem {
  skuId: string;
  productSlug: string;
  productTitle: string;
  skuCode: string;
  attributes: Record<string, string>;
  imageUrl: string | null;
  unitPrice: Money;
  quantity: number;
  lineTotal: Money;
  maxStock?: number;
}

interface AddCartPayload {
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

interface CartContextValue {
  items: UnifiedCartItem[];
  itemCount: number;
  subtotal: Money;
  isDrawerOpen: boolean;
  isSyncing: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (payload: AddCartPayload) => Promise<void>;
  updateQuantity: (skuId: string, quantity: number) => Promise<void>;
  removeItem: (skuId: string) => Promise<void>;
  refreshCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

function serverItemToUnified(item: ServerCartItem): UnifiedCartItem {
  return {
    skuId: item.skuId,
    productSlug: item.productSlug ?? '',
    productTitle: item.productTitle,
    skuCode: item.skuCode,
    attributes: item.attributes ?? {},
    imageUrl: item.imageUrl ?? null,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    lineTotal: item.lineTotal,
  };
}

function guestItemToUnified(item: GuestCartItem): UnifiedCartItem {
  return {
    skuId: item.skuId,
    productSlug: item.productSlug,
    productTitle: item.productTitle,
    skuCode: item.skuCode,
    attributes: item.attributes,
    imageUrl: item.imageUrl,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    lineTotal: {
      amountMinor: item.unitPrice.amountMinor * item.quantity,
      currency: item.unitPrice.currency,
    },
    maxStock: item.maxStock,
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const brand = useBrand();
  const { notify } = useToast();

  const [guestItems, setGuestItems] = useState<GuestCartItem[]>([]);
  const [serverItems, setServerItems] = useState<UnifiedCartItem[]>([]);
  const [serverSubtotal, setServerSubtotal] = useState<Money>({
    amountMinor: 0,
    currency: brand.defaultCurrency,
  });
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const refreshServerCart = useCallback(async () => {
    setIsSyncing(true);
    try {
      const { data, error } = await api.GET('/api/v1/cart');
      if (!error && data) {
        setServerItems(data.items.map(serverItemToUnified));
        setServerSubtotal(data.subtotal);
      }
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Load guest cart or merge guest cart into authenticated server cart
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setServerItems([]);
      setServerSubtotal({ amountMinor: 0, currency: brand.defaultCurrency });
      setGuestItems(loadGuestCart());
      return;
    }

    let cancelled = false;
    (async () => {
      setIsSyncing(true);
      try {
        const pendingGuest = loadGuestCart();
        if (pendingGuest.length > 0) {
          const merged = await mergeGuestCartApi(toMergePayload(pendingGuest));
          if (!cancelled && merged) {
            clearGuestCart();
            setGuestItems([]);
            setServerItems(merged.items.map(serverItemToUnified));
            setServerSubtotal(merged.subtotal);
            notify(`已自動合併 ${pendingGuest.length} 項訪客購物車商品`, 'info');
            return;
          }
        }
        if (!cancelled) {
          const { data, error } = await api.GET('/api/v1/cart');
          if (!cancelled && !error && data) {
            setServerItems(data.items.map(serverItemToUnified));
            setServerSubtotal(data.subtotal);
          }
        }
      } finally {
        if (!cancelled) setIsSyncing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, authLoading, brand.defaultCurrency, notify]);

  const addItem = useCallback(
    async (payload: AddCartPayload) => {
      if (!user) {
        setGuestItems((prev) => {
          const next = incrementGuestItem(prev, payload);
          saveGuestCart(next);
          return next;
        });
        notify(`已加入購物車：${payload.productTitle}`, 'ok');
        setIsDrawerOpen(true);
        return;
      }

      setIsSyncing(true);
      try {
        const existing = serverItems.find((i) => i.skuId === payload.skuId);
        const targetQty = Math.min(99, (existing?.quantity ?? 0) + payload.quantity);
        const { data, error } = await api.PUT('/api/v1/cart/items', {
          body: { skuId: payload.skuId, quantity: targetQty },
        });
        if (error || !data) {
          notify(extractProblemMessage(error, '加入購物車失敗，請確認庫存'), 'err');
          return;
        }
        setServerItems(data.items.map(serverItemToUnified));
        setServerSubtotal(data.subtotal);
        notify(`已加入購物車：${payload.productTitle}`, 'ok');
        setIsDrawerOpen(true);
      } finally {
        setIsSyncing(false);
      }
    },
    [user, serverItems, notify],
  );

  const updateQuantity = useCallback(
    async (skuId: string, quantity: number) => {
      if (!user) {
        setGuestItems((prev) => {
          const existing = prev.find((i) => i.skuId === skuId);
          if (!existing) return prev;
          const next =
            quantity <= 0
              ? removeGuestItem(prev, skuId)
              : upsertGuestItem(prev, { ...existing, quantity });
          saveGuestCart(next);
          return next;
        });
        return;
      }

      setIsSyncing(true);
      try {
        const { data, error } = await api.PUT('/api/v1/cart/items', {
          body: { skuId, quantity: Math.max(0, quantity) },
        });
        if (error || !data) {
          notify(extractProblemMessage(error, '更新數量失敗'), 'err');
          return;
        }
        setServerItems(data.items.map(serverItemToUnified));
        setServerSubtotal(data.subtotal);
      } finally {
        setIsSyncing(false);
      }
    },
    [user, notify],
  );

  const removeItem = useCallback(
    async (skuId: string) => {
      if (!user) {
        setGuestItems((prev) => {
          const next = removeGuestItem(prev, skuId);
          saveGuestCart(next);
          return next;
        });
        return;
      }

      setIsSyncing(true);
      try {
        const { data, error } = await api.DELETE('/api/v1/cart/items/{skuId}', {
          params: { path: { skuId } },
        });
        if (error || !data) {
          notify(extractProblemMessage(error, '移除商品失敗'), 'err');
          return;
        }
        setServerItems(data.items.map(serverItemToUnified));
        setServerSubtotal(data.subtotal);
      } finally {
        setIsSyncing(false);
      }
    },
    [user, notify],
  );

  const items = useMemo(
    () => (user ? serverItems : guestItems.map(guestItemToUnified)),
    [user, serverItems, guestItems],
  );

  const subtotal = useMemo(
    () => (user ? serverSubtotal : computeGuestSubtotal(guestItems, brand.defaultCurrency)),
    [user, serverSubtotal, guestItems, brand.defaultCurrency],
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        isDrawerOpen,
        isSyncing,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        refreshCart: user ? refreshServerCart : async () => setGuestItems(loadGuestCart()),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
