'use client';

import { Suspense, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useBrand } from '@/context/BrandContext';
import { Button } from '@/components/ui/button';

function RegisterInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/account';
  const safeNext = nextPath.startsWith('/') ? nextPath : '/account';

  const { register } = useAuth();
  const brand = useBrand();

  const [displayName, setDisplayName] = useState('');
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
      await register(email.trim(), password, displayName.trim());
      router.replace(safeNext);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '註冊失敗，請確認輸入資料');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:py-20">
      <div className="mb-6 text-center">
        <h1 className="m-0 font-display text-3xl font-bold text-[var(--text)]">建立會員帳號</h1>
        <p className="mt-1.5 mb-0 text-sm text-[var(--muted)]">
          加入 {brand.name}，系統將自動保存並合併您的購物車商品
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
            <label htmlFor="displayName" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
              顯示姓名
            </label>
            <input
              id="displayName"
              name="displayName"
              type="text"
              autoComplete="name"
              enterKeyHint="next"
              required
              maxLength={80}
              placeholder="王小明"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
              電子郵件
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              enterKeyHint="next"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>

          <div>
            <label htmlFor="new-password" className="mb-1.5 block text-sm font-medium text-[var(--text)]">
              設定密碼（至少 8 碼）
            </label>
            <div className="relative">
              <input
                id="new-password"
                name="new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={8}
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
            {submitting ? '建立中…' : '建立會員帳號'}
          </Button>
        </form>

        <p className="mt-5 mb-0 text-center text-sm text-[var(--muted)]">
          已經是會員？{' '}
          <Link
            href={nextPath !== '/account' ? `/login?next=${encodeURIComponent(nextPath)}` : '/login'}
            className="font-semibold text-[var(--accent)] no-underline hover:underline"
          >
            前往登入
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-[var(--muted)]">載入中…</div>}>
      <RegisterInner />
    </Suspense>
  );
}
