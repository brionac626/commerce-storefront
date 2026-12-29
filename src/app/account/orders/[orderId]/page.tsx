'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { api } from '@/api/client';
import type { components } from '@/api/schema';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import {
  extractProblemMessage,
  formatDateTime,
  formatMoney,
  ORDER_STATUS_META,
} from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { buttonClasses } from '@/components/ui/button';

type Order = components['schemas']['Order'];

export default function AccountOrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = use(params);
  const { user, isLoading: authLoading } = useAuth();
  const brand = useBrand();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      const { data, error } = await api.GET('/api/v1/orders/{orderId}', {
        params: { path: { orderId } },
      });
      if (cancelled) return;
      if (error || !data) {
        setErrorMsg(extractProblemMessage(error, '找不到此筆訂單'));
      } else {
        setOrder(data);
        setErrorMsg(null);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, orderId]);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-[var(--muted)]">
        載入訂單明細中…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <h1 className="m-0 font-display text-2xl font-bold text-[var(--text)]">請先登入</h1>
        <Link
          href={`/login?next=${encodeURIComponent(`/account/orders/${orderId}`)}`}
          className={buttonClasses('primary', 'md')}
        >
          登入會員
        </Link>
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <h1 className="m-0 font-display text-2xl font-bold text-[var(--text)]">無法檢視訂單</h1>
        <p className="m-0 text-sm text-[var(--muted)]">{errorMsg}</p>
        <Link href="/account" className={buttonClasses('outline', 'md')}>
          返回會員中心
        </Link>
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.status];

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <Link
          href="/account"
          className="mb-2 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent)] no-underline hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          返回訂單列表
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="m-0 font-mono text-2xl font-bold text-[var(--text)]">
              {order.orderNumber}
            </h1>
            <p className="mt-1 mb-0 text-xs text-[var(--muted)]">
              建立時間：{formatDateTime(order.createdAt)}
            </p>
          </div>
          <Badge tone={meta.tone} icon={meta.icon} className="px-3 py-1 text-sm">
            {meta.label}
          </Badge>
        </div>
      </div>

      {order.status === 'PENDING_PAYMENT' && order.paymentSessionId ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--warn-bd)] bg-[var(--warn-bg)] px-5 py-4 text-sm text-[var(--warn-fg)]">
          <span>此訂單尚未完成付款，可前往 Mock 金流模擬頁繼續操作。</span>
          <a
            href={`${brand.paymentMockUrl}/checkout/${order.paymentSessionId}`}
            className={buttonClasses('primary', 'sm')}
          >
            開啟 Mock 結帳頁
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      ) : null}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
          <h2 className="m-0 mb-3 text-sm font-bold text-[var(--text)]">收件資訊</h2>
          <dl className="m-0 grid grid-cols-[5rem_1fr] gap-y-2 text-sm">
            <dt className="text-[var(--muted)]">收件人</dt>
            <dd className="m-0 font-medium">{order.shippingAddress.recipientName}</dd>
            <dt className="text-[var(--muted)]">電話</dt>
            <dd className="m-0 tabular-nums">{order.shippingAddress.phone}</dd>
            <dt className="text-[var(--muted)]">地址</dt>
            <dd className="m-0">
              {order.shippingAddress.postalCode} {order.shippingAddress.city}{' '}
              {order.shippingAddress.addressLine}
            </dd>
            {order.trackingNumber ? (
              <>
                <dt className="text-[var(--muted)]">物流追蹤</dt>
                <dd className="m-0 font-mono text-xs">{order.trackingNumber}</dd>
              </>
            ) : null}
          </dl>
        </section>

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5">
          <h2 className="m-0 mb-3 text-sm font-bold text-[var(--text)]">Mock 金流與狀態紀錄</h2>
          <dl className="m-0 grid grid-cols-[6.5rem_1fr] gap-y-2 text-sm">
            <dt className="text-[var(--muted)]">Session ID</dt>
            <dd className="m-0 break-all font-mono text-xs">{order.paymentSessionId || '—'}</dd>
            <dt className="text-[var(--muted)]">付款參考號</dt>
            <dd className="m-0 break-all font-mono text-xs">{order.paymentReference || '—'}</dd>
            <dt className="text-[var(--muted)]">最後更新</dt>
            <dd className="m-0">{formatDateTime(order.updatedAt)}</dd>
          </dl>
        </section>
      </div>

      <section className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)]">
        <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
          <h2 className="m-0 text-sm font-bold text-[var(--text)]">訂購明細</h2>
        </div>
        <ul className="m-0 list-none divide-y divide-[var(--border-subtle)] p-0">
          {order.items.map((item) => (
            <li key={item.skuId} className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm">
              <div className="min-w-0">
                <p className="m-0 font-semibold text-[var(--text)]">{item.productTitle}</p>
                <p className="m-0 font-mono text-xs text-[var(--muted)]">
                  {item.skuCode} · {formatMoney(item.unitPrice)} × {item.quantity}
                </p>
              </div>
              <span className="shrink-0 font-bold tabular-nums text-[var(--text)]">
                {formatMoney(item.lineTotal)}
              </span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--surface-alt)] px-5 py-4 text-base font-bold">
          <span>訂單總額</span>
          <span className="tabular-nums">{formatMoney(order.totalAmount)}</span>
        </div>
      </section>
    </div>
  );
}
