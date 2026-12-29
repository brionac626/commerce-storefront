'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, Clock, ExternalLink, RefreshCw, XCircle } from 'lucide-react';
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
import { Button, buttonClasses } from '@/components/ui/button';

type Order = components['schemas']['Order'];

function CheckoutResultInner() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const { user, isLoading: authLoading } = useAuth();
  const brand = useBrand();

  const [order, setOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrder = useCallback(async () => {
    if (!orderId) {
      setErrorMsg('缺少 orderId 查詢參數');
      setLoading(false);
      return;
    }
    const { data, error } = await api.GET('/api/v1/orders/{orderId}', {
      params: { path: { orderId } },
    });
    if (error || !data) {
      setErrorMsg(extractProblemMessage(error, '無法查詢訂單付款狀態'));
    } else {
      setOrder(data);
      setErrorMsg(null);
    }
    setLoading(false);
  }, [orderId]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    void fetchOrder();
  }, [authLoading, user, fetchOrder]);

  // Poll while awaiting asynchronous HMAC Webhook delivery
  useEffect(() => {
    if (!user || !order || order.status !== 'PENDING_PAYMENT') return;
    const timer = window.setInterval(() => {
      void fetchOrder();
    }, 1200);
    return () => window.clearInterval(timer);
  }, [user, order, fetchOrder]);

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <RefreshCw className="mx-auto mb-3 h-8 w-8 animate-spin text-[var(--accent)]" aria-hidden="true" />
        <h1 className="m-0 font-display text-2xl font-bold text-[var(--text)]">正在確認訂單付款結果…</h1>
        <p className="mt-2 mb-0 text-sm text-[var(--muted)]">系統正在等候 Mock 金流 Webhook 回呼更新。</p>
      </div>
    );
  }

  if (!user) {
    const nextUrl = orderId ? `/checkout/result?orderId=${encodeURIComponent(orderId)}` : '/account';
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <h1 className="m-0 font-display text-2xl font-bold text-[var(--text)]">請登入以檢視付款結果</h1>
        <p className="m-0 text-sm text-[var(--muted)]">為保護訂單資料安全，請先登入購買時使用的會員帳號。</p>
        <Link href={`/login?next=${encodeURIComponent(nextUrl)}`} className={buttonClasses('primary', 'md')}>
          登入會員
        </Link>
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <XCircle className="mx-auto h-10 w-10 text-[var(--err-fg)]" aria-hidden="true" />
        <h1 className="m-0 font-display text-2xl font-bold text-[var(--text)]">查詢訂單失敗</h1>
        <p className="m-0 text-sm text-[var(--muted)]">{errorMsg || '找不到此筆訂單'}</p>
        <Link href="/account" className={buttonClasses('outline', 'md')}>
          前往會員中心
        </Link>
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.status];
  const isPaid = order.status === 'PAID' || order.status === 'SHIPPED' || order.status === 'COMPLETED';
  const isCancelled = order.status === 'CANCELLED';

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <div className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          {isPaid ? (
            <CheckCircle2 className="mb-3 h-12 w-12 text-[var(--ok-fg)]" aria-hidden="true" />
          ) : isCancelled ? (
            <XCircle className="mb-3 h-12 w-12 text-[var(--err-fg)]" aria-hidden="true" />
          ) : (
            <Clock className="mb-3 h-12 w-12 text-[var(--warn-fg)]" aria-hidden="true" />
          )}

          <Badge tone={meta.tone} icon={meta.icon} className="mb-3">
            {meta.label}
          </Badge>

          <h1 className="m-0 font-display text-2xl font-bold text-[var(--text)]">
            {isPaid
              ? '付款成功，感謝您的訂購'
              : isCancelled
                ? '付款未完成，訂單已取消並回補庫存'
                : '等待 Mock 金流回呼確認中'}
          </h1>

          <p className="mt-2 mb-0 text-sm text-[var(--muted)]">
            {isPaid
              ? '已成功接收 payment-mock-service 的 HMAC-SHA256 簽章 Webhook，商家可於後台安排出貨。'
              : isCancelled
                ? '您可以重新瀏覽商品並再次嘗試模擬結帳。'
                : '頁面會自動輪詢訂單狀態；若您尚未於模擬結帳頁完成操作，可點擊下方按鈕返回。'}
          </p>
        </div>

        <dl className="m-0 grid grid-cols-[6.5rem_1fr] gap-y-2 border-y border-[var(--border-subtle)] py-4 text-sm">
          <dt className="text-[var(--muted)]">訂單編號</dt>
          <dd className="m-0 font-mono font-semibold text-[var(--text)]">{order.orderNumber}</dd>
          <dt className="text-[var(--muted)]">訂單金額</dt>
          <dd className="m-0 font-bold tabular-nums text-[var(--text)]">
            {formatMoney(order.totalAmount)}
          </dd>
          <dt className="text-[var(--muted)]">建立時間</dt>
          <dd className="m-0 text-[var(--text)]">{formatDateTime(order.createdAt)}</dd>
          {order.paymentSessionId ? (
            <>
              <dt className="text-[var(--muted)]">Session ID</dt>
              <dd className="m-0 break-all font-mono text-xs text-[var(--muted)]">
                {order.paymentSessionId}
              </dd>
            </>
          ) : null}
        </dl>

        <div className="flex flex-wrap justify-center gap-3">
          {order.status === 'PENDING_PAYMENT' ? (
            <>
              <Button variant="outline" onClick={() => void fetchOrder()}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                立即重新整理
              </Button>
              {order.paymentSessionId ? (
                <a
                  href={`${brand.paymentMockUrl}/checkout/${order.paymentSessionId}`}
                  className={buttonClasses('primary', 'md')}
                >
                  返回 Mock 結帳頁
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : null}
            </>
          ) : null}
          <Link href={`/account/orders/${order.id}`} className={buttonClasses(isPaid ? 'primary' : 'outline', 'md')}>
            查看訂單詳情
          </Link>
          <Link href="/products" className={buttonClasses('outline', 'md')}>
            繼續逛逛
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutResultPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-20 text-center text-sm text-[var(--muted)]">
          載入訂單結果中…
        </div>
      }
    >
      <CheckoutResultInner />
    </Suspense>
  );
}
