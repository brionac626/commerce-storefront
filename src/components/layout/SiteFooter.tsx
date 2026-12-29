import Link from 'next/link';
import type { BrandConfig } from '@/config/brand';
import { BrandLogo } from './BrandLogo';

export function SiteFooter({ brand }: { brand: BrandConfig }) {
  return (
    <footer className="mt-20 border-t border-[var(--border-subtle)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[2fr_1fr_1fr] lg:px-8">
        <div className="space-y-3">
          <BrandLogo brand={brand} />
          <p className="m-0 max-w-md text-sm text-[var(--muted)]">{brand.story.body}</p>
          <p className="m-0 text-xs font-medium tracking-wider uppercase text-[var(--muted)]">
            {brand.story.location}
          </p>
        </div>

        <div className="space-y-3">
          <h2 className="m-0 text-xs font-bold tracking-wider uppercase text-[var(--text)]">
            商店導覽
          </h2>
          <ul className="m-0 list-none space-y-2 p-0 text-sm">
            <li>
              <Link href="/products" className="text-[var(--muted)] no-underline hover:text-[var(--accent)]">
                全系列商品
              </Link>
            </li>
            <li>
              <Link href="/products?category=apparel" className="text-[var(--muted)] no-underline hover:text-[var(--accent)]">
                質感服飾
              </Link>
            </li>
            <li>
              <Link href="/products?category=accessories" className="text-[var(--muted)] no-underline hover:text-[var(--accent)]">
                日常配件
              </Link>
            </li>
            <li>
              <Link href="/products?category=home-living" className="text-[var(--muted)] no-underline hover:text-[var(--accent)]">
                居家選物
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="m-0 text-xs font-bold tracking-wider uppercase text-[var(--text)]">
            會員與服務
          </h2>
          <ul className="m-0 list-none space-y-2 p-0 text-sm">
            <li>
              <Link href="/account" className="text-[var(--muted)] no-underline hover:text-[var(--accent)]">
                會員中心與訂單紀錄
              </Link>
            </li>
            <li>
              <Link href="/login" className="text-[var(--muted)] no-underline hover:text-[var(--accent)]">
                會員登入
              </Link>
            </li>
            <li>
              <Link href="/register" className="text-[var(--muted)] no-underline hover:text-[var(--accent)]">
                註冊新帳號
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-alt)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-[var(--muted)] sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} {brand.footer.copyrightHolder}</span>
          <span>{brand.footer.note}</span>
        </div>
      </div>
    </footer>
  );
}
