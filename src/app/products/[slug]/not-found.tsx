import Link from 'next/link';
import { buttonClasses } from '@/components/ui/button';

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-24 text-center">
      <p className="m-0 font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
        404 Not Found
      </p>
      <h1 className="mt-2 mb-3 font-display text-3xl font-bold text-[var(--text)]">
        找不到此商品
      </h1>
      <p className="m-0 mb-8 text-sm text-[var(--muted)]">
        該商品可能已下架或網址有誤，歡迎瀏覽其他精選選品。
      </p>
      <Link href="/products" className={buttonClasses('primary', 'md')}>
        返回商品列表
      </Link>
    </div>
  );
}
