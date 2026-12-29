'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Moon, ShoppingBag, Sun, User } from 'lucide-react';
import { useBrand } from '@/context/BrandContext';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { BrandLogo } from './BrandLogo';
import { Button } from '@/components/ui/button';
import { NativeDialog } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: '首頁', exact: true },
  { href: '/products', label: '全系列商品', exact: false },
  { href: '/products?category=apparel', label: '質感服飾', exact: false },
  { href: '/products?category=home-living', label: '居家選物', exact: false },
];

export function SiteHeader() {
  const brand = useBrand();
  const { user } = useAuth();
  const { itemCount, openDrawer } = useCart();
  const pathname = usePathname();

  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    setTheme(current === 'dark' ? 'dark' : 'light');
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.setAttribute('data-theme', next);
    try {
      window.localStorage.setItem('commerce_storefront_theme', next);
    } catch {
      // ignore storage failure
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--surface)]/95 backdrop-blur-sm">
      <div className="bg-[var(--text)] px-4 py-1.5 text-center text-xs tracking-wide text-[var(--surface)]">
        {brand.announcement}
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="開啟導覽選單"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </Button>

          <Link href="/" className="no-underline">
            <BrandLogo brand={brand} />
          </Link>
        </div>

        <nav aria-label="主要導覽" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => {
            const active = link.exact
              ? pathname === '/'
              : link.href === '/products' && pathname.startsWith('/products');
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'text-sm font-medium no-underline transition-colors hover:text-[var(--accent)]',
                  active ? 'text-[var(--accent)]' : 'text-[var(--text)]',
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label={theme === 'dark' ? '切換為淺色主題' : '切換為深色主題'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </Button>

          <Link
            href={user ? '/account' : '/login'}
            aria-label={user ? '會員中心' : '登入會員'}
            className="inline-flex h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium text-[var(--text)] no-underline hover:bg-[var(--surface-alt)]"
          >
            <User className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{user ? user.displayName : '登入'}</span>
          </Link>

          <Button
            variant="outline"
            size="sm"
            aria-label={`開啟購物車，目前 ${itemCount} 件商品`}
            onClick={openDrawer}
            className="relative"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">購物車</span>
            <span
              data-testid="cart-badge"
              className="grid min-w-5 place-items-center rounded bg-[var(--accent)] px-1 text-[11px] font-bold tabular-nums text-[var(--accent-fg)]"
            >
              {itemCount}
            </span>
          </Button>
        </div>
      </div>

      <NativeDialog
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        title={brand.name}
        description={brand.tagline}
        variant="drawer-left"
      >
        <nav aria-label="行動版導覽" className="flex flex-col gap-1">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-3 py-2.5 text-sm font-medium text-[var(--text)] no-underline hover:bg-[var(--surface-alt)]"
            >
              {link.label}
            </Link>
          ))}
          <hr className="my-2 border-[var(--border-subtle)]" />
          <Link
            href={user ? '/account' : '/login'}
            onClick={() => setMobileOpen(false)}
            className="rounded-md px-3 py-2.5 text-sm font-medium text-[var(--text)] no-underline hover:bg-[var(--surface-alt)]"
          >
            {user ? '會員中心與訂單' : '登入 / 註冊會員'}
          </Link>
        </nav>
      </NativeDialog>
    </header>
  );
}
