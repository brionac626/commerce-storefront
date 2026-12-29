'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { LogOut, Package } from 'lucide-react';
import { api } from '@/api/client';
import type { components } from '@/api/schema';
import { useAuth } from '@/context/AuthContext';
import {
  extractProblemMessage,
  formatDateTime,
  formatMoney,
  ORDER_STATUS_META,
} from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button, buttonClasses } from '@/components/ui/button';

type Order = components['schemas']['Order'];

export default function AccountPage() {
  const { user, isLoading: authLoading, logout } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setLoadingOrders(true);
    (async () => {
      const { data, error } = await api.GET('/api/v1/orders', {
        params: { query: { page: 1, pageSize: 20 } },
      });
      if (cancelled) return;
      if (error || !data) {
        setErrorMsg(extractProblemMessage(error, '無法載入歷史訂單'));
      } else {
        setOrders(data.items);
        setErrorMsg(null);
      }
      setLoadingOrders(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center text-sm text-[var(--muted)]">
        載入會員資料中…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-4">
        <h1 className="m-0 font-display text-2xl font-bold text-[var(--text)]">會員中心</h1>
        <p className="m-0 text-sm text-[var(--muted)]">請登入以查詢個人歷史訂單與出貨進度。</p>
        <div className="flex justify-center gap-3 pt-2">
          <Link href="/login?next=%2Faccount" className={buttonClasses('primary', 'md')}>
            登入會員
          </Link>
          <Link href="/register?next=%2Faccount" className={buttonClasses('outline', 'md')}>
            註冊新帳號
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
        <div>
          <h1 className="m-0 font-display text-3xl font-bold text-[var(--text)]">會員中心</h1>
          <p className="mt-1 mb-0 text-sm text-[var(--muted)]">
            {user.displayName} · <span className="font-mono text-xs">{user.email}</span>
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={logout}>
          <LogOut className="h-4 w-4" aria-hidden="true" />
          登出帳號
        </Button>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="m-0 font-display text-xl font-bold text-[var(--text)]">歷史訂單</h2>
          <Link href="/products" className="text-sm font-semibold text-[var(--accent)] no-underline hover:underline">
            繼續選購 →
          </Link>
        </div>

        {errorMsg ? (
          <div role="alert" className="rounded-lg border border-[var(--err-bd)] bg-[var(--err-bg)] px-4 py-3 text-sm text-[var(--err-fg)]">
            {errorMsg}
          </div>
        ) : null}

        {loadingOrders ? (
          <p className="text-sm text-[var(--muted)]">載入訂單列表中…</p>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-14 text-center">
            <Package className="mx-auto mb-3 h-9 w-9 text-[var(--muted)] opacity-60" aria-hidden="true" />
            <p className="m-0 text-sm font-semibold text-[var(--text)]">尚無歷史訂單紀錄</p>
            <p className="mt-1 mb-5 text-xs text-[var(--muted)]">完成第一次 Mock 結帳後，訂單將顯示於此處。</p>
            <Link href="/products" className={buttonClasses('primary', 'sm')}>
              探索全系列商品
            </Link>
          </div>
        ) : (
          <ul className="m-0 list-none space-y-3 p-0">
            {orders.map((ord) => {
              const meta = ORDER_STATUS_META[ord.status];
              return (
                <li
                  key={ord.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-[var(--text)]">
                        {ord.orderNumber}
                      </span>
                      <Badge tone={meta.tone} icon={meta.icon}>
                        {meta.label}
                      </Badge>
                    </div>
                    <p className="m-0 text-xs text-[var(--muted)]">
                      {formatDateTime(ord.createdAt)} · 共 {ord.items.reduce((s, i) => s + i.quantity, 0)} 件商品
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-base font-bold tabular-nums text-[var(--text)]">
                      {formatMoney(ord.totalAmount)}
                    </span>
                    <Link href={`/account/orders/${ord.id}`} className={buttonClasses('outline', 'sm')}>
                      查看明細
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
