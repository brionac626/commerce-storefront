'use client';

import { useMemo, useState } from 'react';
import { Check, Minus, Plus, ShieldCheck, ShoppingBag, Truck } from 'lucide-react';
import type { Product } from '@/api/server';
import { useCart } from '@/context/CartContext';
import {
  formatMoney,
  getAttributeLabel,
  getProductImages,
} from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ProductDetailClient({ product }: { product: Product }) {
  const { addItem, isSyncing } = useCart();
  const images = useMemo(() => getProductImages(product), [product]);
  const activeSkus = useMemo(() => product.skus.filter((s) => s.isActive), [product.skus]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSkuId, setSelectedSkuId] = useState<string>(
    activeSkus.find((s) => s.stockQty > 0)?.id || activeSkus[0]?.id || '',
  );
  const [quantity, setQuantity] = useState(1);

  const selectedSku = useMemo(
    () => activeSkus.find((s) => s.id === selectedSkuId) || activeSkus[0],
    [activeSkus, selectedSkuId],
  );

  // Extract attribute keys across active SKUs (e.g., color, size, capacity)
  const attributeDimensions = useMemo(() => {
    const keyMap = new Map<string, string[]>();
    for (const sku of activeSkus) {
      for (const [key, val] of Object.entries(sku.attributes || {})) {
        const list = keyMap.get(key) ?? [];
        if (!list.includes(val)) list.push(val);
        keyMap.set(key, list);
      }
    }
    return Array.from(keyMap.entries()).map(([key, values]) => ({ key, values }));
  }, [activeSkus]);

  const handleSelectAttribute = (key: string, value: string) => {
    const currentAttrs = selectedSku?.attributes || {};
    const exactMatch = activeSkus.find((sku) => {
      if (sku.attributes[key] !== value) return false;
      return Object.entries(currentAttrs).every(
        ([k, v]) => k === key || sku.attributes[k] === v,
      );
    });
    const fallbackMatch = exactMatch || activeSkus.find((sku) => sku.attributes[key] === value);
    if (fallbackMatch) {
      setSelectedSkuId(fallbackMatch.id);
      setQuantity(1);
    }
  };

  const outOfStock = !selectedSku || selectedSku.stockQty <= 0;

  const handleAddToCart = async () => {
    if (!selectedSku || outOfStock) return;
    await addItem({
      skuId: selectedSku.id,
      productSlug: product.slug,
      productTitle: product.title,
      skuCode: selectedSku.skuCode,
      attributes: selectedSku.attributes,
      imageUrl: images[0] || null,
      unitPrice: selectedSku.price,
      quantity,
      maxStock: selectedSku.stockQty,
    });
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-start">
      {/* Gallery */}
      <div className="space-y-4">
        <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-alt)]">
          <img
            src={images[activeImageIdx] || images[0]}
            alt={product.title}
            width={960}
            height={720}
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
        </div>

        {images.length > 1 ? (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {images.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                aria-label={`檢視商品圖片 ${idx + 1}`}
                aria-pressed={idx === activeImageIdx}
                onClick={() => setActiveImageIdx(idx)}
                className={cn(
                  'h-20 w-20 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 bg-[var(--surface-alt)] p-0 transition-colors',
                  idx === activeImageIdx
                    ? 'border-[var(--accent)]'
                    : 'border-[var(--border-subtle)] hover:border-[var(--border)]',
                )}
              >
                <img
                  src={src}
                  alt=""
                  width={80}
                  height={80}
                  fetchPriority="low"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Details & SKU Selector */}
      <div className="space-y-6">
        <div className="space-y-2 border-b border-[var(--border-subtle)] pb-5">
          <div className="flex flex-wrap items-center gap-2">
            {selectedSku ? (
              <span className="font-mono text-xs text-[var(--muted)]">
                SKU: {selectedSku.skuCode}
              </span>
            ) : null}
            {outOfStock ? (
              <Badge tone="err" icon="✕">已售完</Badge>
            ) : selectedSku && selectedSku.stockQty <= 5 ? (
              <Badge tone="warn" icon="!">僅剩 {selectedSku.stockQty} 件</Badge>
            ) : selectedSku ? (
              <Badge tone="ok" icon="✓">現貨 {selectedSku.stockQty} 件</Badge>
            ) : null}
          </div>

          <h1 className="m-0 font-display text-3xl font-bold tracking-tight text-[var(--text)]">
            {product.title}
          </h1>

          <p className="m-0 text-2xl font-bold tabular-nums text-[var(--text)]">
            {selectedSku ? formatMoney(selectedSku.price) : '—'}
          </p>
        </div>

        {product.description ? (
          <p className="m-0 text-sm leading-relaxed text-[var(--muted)]">{product.description}</p>
        ) : null}

        {/* Dynamic Attribute Selector */}
        {attributeDimensions.length > 0 ? (
          <div className="space-y-4">
            {attributeDimensions.map((dim) => (
              <fieldset key={dim.key} className="m-0 border-0 p-0">
                <legend className="mb-2 text-xs font-bold tracking-wider uppercase text-[var(--text)]">
                  {getAttributeLabel(dim.key)}：
                  <span className="font-normal text-[var(--muted)]">
                    {selectedSku?.attributes[dim.key] || ''}
                  </span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {dim.values.map((val) => {
                    const isSelected = selectedSku?.attributes[dim.key] === val;
                    const exists = activeSkus.some((s) => s.attributes[dim.key] === val && s.stockQty > 0);
                    return (
                      <button
                        key={val}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleSelectAttribute(dim.key, val)}
                        className={cn(
                          'inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3.5 py-2 text-sm font-medium transition-colors',
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                            : 'border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--border)]',
                          !exists && !isSelected && 'opacity-50 line-through',
                        )}
                      >
                        {isSelected ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                        {val}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        ) : null}

        {/* Quantity & Add to Cart */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <div className="inline-flex h-12 items-center rounded-md border border-[var(--border)] bg-[var(--surface)]">
            <button
              type="button"
              aria-label="減少購買數量"
              disabled={quantity <= 1 || outOfStock}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="grid h-full w-11 cursor-pointer place-items-center text-[var(--text)] hover:bg-[var(--surface-alt)] disabled:opacity-40"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span
              data-testid="pdp-qty"
              className="min-w-10 text-center text-sm font-bold tabular-nums"
            >
              {quantity}
            </span>
            <button
              type="button"
              aria-label="增加購買數量"
              disabled={outOfStock || !selectedSku || quantity >= selectedSku.stockQty}
              onClick={() =>
                setQuantity((q) =>
                  selectedSku ? Math.min(selectedSku.stockQty, Math.min(99, q + 1)) : q,
                )
              }
              className="grid h-full w-11 cursor-pointer place-items-center text-[var(--text)] hover:bg-[var(--surface-alt)] disabled:opacity-40"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <Button
            size="lg"
            className="flex-1 min-w-44"
            disabled={outOfStock || isSyncing}
            onClick={() => void handleAddToCart()}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {outOfStock ? '目前售完' : '加入購物車'}
          </Button>
        </div>

        {/* Service Notes */}
        <div className="grid gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-alt)] p-4 text-xs text-[var(--muted)] sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <p className="m-0 font-semibold text-[var(--text)]">防超賣即時庫存鎖定</p>
              <p className="m-0">結帳交易內執行 SELECT FOR UPDATE，確保庫存精準。</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <p className="m-0 font-semibold text-[var(--text)]">Mock 金流沙盒結帳</p>
              <p className="m-0">不收取真實款項，可一鍵模擬付款成功、失敗與逾時。</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
