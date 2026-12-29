'use client';

import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { formatAttributes, formatMoney } from '@/lib/format';
import { NativeDialog } from '@/components/ui/dialog';
import { Button, buttonClasses } from '@/components/ui/button';

export function CartDrawer() {
  const { user } = useAuth();
  const {
    items,
    itemCount,
    subtotal,
    isDrawerOpen,
    isSyncing,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  const checkoutHref = user ? '/checkout' : '/login?next=%2Fcheckout';

  return (
    <NativeDialog
      open={isDrawerOpen}
      onClose={closeDrawer}
      title={`購物車（${itemCount}）`}
      description={user ? '已同步至您的會員帳號' : '訪客暫存中，登入或註冊後自動合併'}
      variant="drawer-right"
      footer={
        items.length > 0 ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[var(--muted)]">商品小計</span>
              <span className="text-lg font-bold tabular-nums text-[var(--text)]">
                {formatMoney(subtotal)}
              </span>
            </div>
            {!user ? (
              <p className="m-0 rounded-md border border-[var(--info-bd)] bg-[var(--info-bg)] px-3 py-2 text-xs text-[var(--info-fg)]">
                前往結帳將先導引至登入／註冊，系統會自動合併此購物車內容。
              </p>
            ) : null}
            <Link
              href={checkoutHref}
              onClick={closeDrawer}
              className={buttonClasses('primary', 'lg', 'w-full')}
            >
              前往結帳
            </Link>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <ShoppingBag className="mb-3 h-10 w-10 text-[var(--muted)] opacity-60" aria-hidden="true" />
          <p className="m-0 text-sm font-medium text-[var(--text)]">購物車目前是空的</p>
          <p className="mt-1 mb-5 text-xs text-[var(--muted)]">
            探索本季選品，挑選喜歡的顏色與尺寸規格。
          </p>
          <Link
            href="/products"
            onClick={closeDrawer}
            className={buttonClasses('outline', 'sm')}
          >
            瀏覽全系列商品
          </Link>
        </div>
      ) : (
        <ul className="m-0 list-none divide-y divide-[var(--border-subtle)] p-0">
          {items.map((item) => {
            const attrText = formatAttributes(item.attributes);
            const imgSrc = item.imageUrl || `/images/${item.productSlug}.jpg`;
            return (
              <li key={item.skuId} className="flex gap-3 py-4 first:pt-0">
                <Link
                  href={`/products/${item.productSlug}`}
                  onClick={closeDrawer}
                  className="block h-20 w-20 shrink-0 overflow-hidden rounded-md border border-[var(--border-subtle)] bg-[var(--surface-alt)]"
                >
                  <img
                    src={imgSrc}
                    alt={item.productTitle}
                    width={80}
                    height={80}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = '/images/hero-atelier.jpg';
                    }}
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${item.productSlug}`}
                        onClick={closeDrawer}
                        className="truncate text-sm font-semibold text-[var(--text)] no-underline hover:text-[var(--accent)]"
                      >
                        {item.productTitle}
                      </Link>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 shrink-0 text-[var(--muted)] hover:text-[var(--err-fg)]"
                        aria-label={`移除 ${item.productTitle}`}
                        disabled={isSyncing}
                        onClick={() => void removeItem(item.skuId)}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </div>
                    {attrText ? (
                      <p className="m-0 text-xs text-[var(--muted)]">{attrText}</p>
                    ) : null}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--surface-alt)]">
                      <button
                        type="button"
                        aria-label={`減少 ${item.productTitle} 數量`}
                        disabled={isSyncing}
                        onClick={() => void updateQuantity(item.skuId, item.quantity - 1)}
                        className="grid h-7 w-7 cursor-pointer place-items-center text-[var(--text)] hover:bg-[var(--surface)] disabled:opacity-50"
                      >
                        <Minus className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <span className="min-w-7 text-center text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`增加 ${item.productTitle} 數量`}
                        disabled={
                          isSyncing ||
                          (typeof item.maxStock === 'number' && item.quantity >= item.maxStock)
                        }
                        onClick={() => void updateQuantity(item.skuId, item.quantity + 1)}
                        className="grid h-7 w-7 cursor-pointer place-items-center text-[var(--text)] hover:bg-[var(--surface)] disabled:opacity-50"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold tabular-nums text-[var(--text)]">
                      {formatMoney(item.lineTotal)}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </NativeDialog>
  );
}
