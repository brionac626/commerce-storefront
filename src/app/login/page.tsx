'use client';

import { Suspense, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import { Button } from '@/components/ui/button';

function LoginInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/account';
  const safeNext = nextPath.startsWith('/') ? nextPath : '/account';

  const { login } = useAuth();
  const brand = useBrand();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace(safeNext);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '登入失敗，請確認 Email 與密碼');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:py-20">
      <div className="mb-6 text-center">
        <h1 className="m-0 font-display text-3xl font-bold text-[var(--text)]">會員登入</h1>
        <p className="mt-1.5 mb-0 text-sm text-[var(--muted)]">
          登入 {brand.name} 以同步購物車、進行結帳與追蹤訂單狀態
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-7">
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-md border border-[var(--err-bd)] bg-[var(--err-bg)] px-3 py-2.5 text-sm text-[var(--err-fg)]"
            >
              <span aria-hidden="true">✕</span>
              <span>{errorMsg}</span>
            </div>
          ) : null}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
              電子郵件
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              enterKeyHint="next"
              required
              placeholder="customer@commerce.local"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
              密碼
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                enterKeyHint="done"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 pr-11 text-sm text-[var(--text)]"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? '隱藏密碼' : '顯示密碼'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-md text-[var(--muted)] hover:text-[var(--text)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={submitting}>
            {submitting ? '登入中…' : '登入會員'}
          </Button>
        </form>

        <p className="mt-5 mb-0 text-center text-sm text-[var(--muted)]">
          還沒有帳號？{' '}
          <Link
            href={nextPath !== '/account' ? `/register?next=${encodeURIComponent(nextPath)}` : '/register'}
            className="font-semibold text-[var(--accent)] no-underline hover:underline"
          >
            建立新會員帳號
          </Link>
        </p>

        <div className="mt-5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-alt)] px-3.5 py-3 text-xs text-[var(--muted)]">
          <p className="m-0 mb-1 font-semibold text-[var(--text)]">Demo 預設會員帳號</p>
          <p className="m-0 font-mono">customer@commerce.local / Customer1234!</p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-[var(--muted)]">載入中…</div>}>
      <LoginInner />
    </Suspense>
  );
}
