'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ShieldCheck, ShoppingBag } from 'lucide-react';
import { api } from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { extractProblemMessage, formatAttributes, formatMoney } from '@/lib/format';
import { Button, buttonClasses } from '@/components/ui/button';

export default function CheckoutPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { items, subtotal, isSyncing, refreshCart } = useCart();

  const [recipientName, setRecipientName] = useState('');
  const [phone, setPhone] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [city, setCity] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const idempotencyKeyRef = useRef<string>('');

  useEffect(() => {
    if (user && !recipientName) {
      setRecipientName(user.displayName);
    }
  }, [user, recipientName]);

  useEffect(() => {
    if (!idempotencyKeyRef.current && typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
      idempotencyKeyRef.current = `stf-${crypto.randomUUID()}`;
    } else if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = `stf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
  }, []);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[var(--muted)]">
        驗證會員身份中…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-[var(--accent)]" aria-hidden="true" />
        <h1 className="m-0 font-display text-2xl font-bold text-[var(--text)]">請先登入以完成結帳</h1>
        <p className="mt-2 mb-6 text-sm text-[var(--muted)]">
          登入或註冊新會員後，系統會自動合併您目前暫存於瀏覽器的購物車商品。
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/login?next=%2Fcheckout" className={buttonClasses('primary', 'lg')}>
            登入會員
          </Link>
          <Link href="/register?next=%2Fcheckout" className={buttonClasses('outline', 'lg')}>
            註冊新帳號
          </Link>
        </div>
      </div>
    );
  }

  if (isSyncing && items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[var(--muted)]">
        正在同步購物車商品…
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="m-0 font-display text-2xl font-bold text-[var(--text)]">購物車目前為空</h1>
        <p className="mt-2 mb-6 text-sm text-[var(--muted)]">請先挑選商品加入購物車再進行結帳。</p>
        <Link href="/products" className={buttonClasses('primary', 'md')}>
          前往選購商品
        </Link>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const returnUrl = `${window.location.origin}/checkout/result`;
      const { data, error } = await api.POST('/api/v1/orders', {
        params: {
          header: {
            'Idempotency-Key': idempotencyKeyRef.current,
          },
        },
        body: {
          shippingAddress: {
            recipientName: recipientName.trim(),
            phone: phone.trim(),
            postalCode: postalCode.trim(),
            city: city.trim(),
            addressLine: addressLine.trim(),
          },
          customerNote: customerNote.trim() || undefined,
          returnUrl,
        },
      });

      if (error || !data) {
        setErrorMsg(extractProblemMessage(error, '建立訂單失敗，請稍後再試'));
        // Rotate key on deterministic conflict/failure only if needed
        return;
      }

      await refreshCart();
      window.location.assign(data.paymentCheckoutUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '網路錯誤，請稍後再試');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="m-0 font-display text-3xl font-bold text-[var(--text)]">填寫收件資訊與結帳</h1>
        <p className="mt-1 mb-0 text-sm text-[var(--muted)]">
          送出訂單後將鎖定庫存並導轉至獨立的 Mock 金流模擬結帳頁（不會產生真實扣款）。
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8"
        >
          {errorMsg ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-[var(--err-bd)] bg-[var(--err-bg)] px-3.5 py-2.5 text-sm text-[var(--err-fg)]"
            >
              <span aria-hidden="true">✕</span>
              <span>{errorMsg}</span>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="recipientName" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
                收件人姓名 *
              </label>
              <input
                id="recipientName"
                name="recipientName"
                type="text"
                autoComplete="name"
                enterKeyHint="next"
                required
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>

            <div>
              <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
                聯絡電話 *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                enterKeyHint="next"
                required
                placeholder="0912345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
            <div>
              <label htmlFor="postalCode" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
                郵遞區號 *
              </label>
              <input
                id="postalCode"
                name="postalCode"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                enterKeyHint="next"
                required
                placeholder="100"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm tabular-nums text-[var(--text)]"
              />
            </div>

            <div>
              <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
                縣市 *
              </label>
              <input
                id="city"
                name="city"
                type="text"
                autoComplete="address-level2"
                enterKeyHint="next"
                required
                placeholder="台北市"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="addressLine" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
              詳細收件地址 *
            </label>
            <textarea
              id="addressLine"
              name="addressLine"
              rows={2}
              autoComplete="street-address"
              required
              placeholder="中正區重慶南路一段 122 號 3 樓"
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--text)]"
            />
          </div>

          <div>
            <label htmlFor="customerNote" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
              訂單備註（選填）
            </label>
            <textarea
              id="customerNote"
              name="customerNote"
              rows={2}
              maxLength={500}
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm text-[var(--text)]"
            />
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-alt)] px-4 py-3 text-xs text-[var(--muted)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>
              本結帳流程已啟用 <code className="font-mono">Idempotency-Key</code> 冪等保護與資料庫列鎖防超賣交易。
            </span>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? '正在建立訂單與付款連結…' : '前往 Mock 金流付款'}
          </Button>
        </form>

        {/* Order Summary */}
        <aside className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6">
          <h2 className="m-0 font-display text-lg font-bold text-[var(--text)]">訂單摘要</h2>
          <ul className="m-0 list-none divide-y divide-[var(--border-subtle)] p-0">
            {items.map((item) => {
              const attr = formatAttributes(item.attributes);
              return (
                <li key={item.skuId} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="m-0 truncate font-medium text-[var(--text)]">{item.productTitle}</p>
                    <p className="m-0 text-xs text-[var(--muted)]">
                      {attr ? `${attr} · ` : ''}數量 {item.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold tabular-nums text-[var(--text)]">
                    {formatMoney(item.lineTotal)}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="border-t border-[var(--border-subtle)] pt-4">
            <div className="flex items-center justify-between text-base font-bold text-[var(--text)]">
              <span>應付總額</span>
              <span className="tabular-nums">{formatMoney(subtotal)}</span>
            </div>
            <p className="mt-1 mb-0 text-xs text-[var(--muted)]">免運費示意（Demo 未計入運費模組）</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
