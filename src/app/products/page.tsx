import type { Metadata } from 'next';
import Link from 'next/link';
import { Search } from 'lucide-react';
import { fetchCategories, fetchProducts } from '@/api/server';
import { getRuntimeBrandConfig } from '@/config/brand';
import { ProductCard } from '@/components/catalog/ProductCard';
import { Button, buttonClasses } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type ProductsSearchParams = Promise<{
  category?: string;
  q?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
}>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: ProductsSearchParams;
}): Promise<Metadata> {
  const sp = await searchParams;
  const brand = getRuntimeBrandConfig();
  const title = sp.category
    ? `${sp.category} 分類商品`
    : sp.q
      ? `搜尋「${sp.q}」`
      : '全系列商品';
  return {
    title,
    description: `瀏覽 ${brand.name} 的全部精選單品，支援分類、關鍵字、價格區間篩選與排序。`,
  };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: ProductsSearchParams;
}) {
  const sp = await searchParams;
  const category = sp.category?.trim() || undefined;
  const q = sp.q?.trim() || undefined;
  const minPriceRaw = sp.minPrice ? Number(sp.minPrice) : undefined;
  const maxPriceRaw = sp.maxPrice ? Number(sp.maxPrice) : undefined;
  const minPrice = Number.isFinite(minPriceRaw) && (minPriceRaw ?? -1) >= 0 ? minPriceRaw : undefined;
  const maxPrice = Number.isFinite(maxPriceRaw) && (maxPriceRaw ?? -1) >= 0 ? maxPriceRaw : undefined;
  const sort =
    sp.sort === 'price_asc' || sp.sort === 'price_desc' || sp.sort === 'newest'
      ? sp.sort
      : 'newest';
  const page = Math.max(1, Number(sp.page) || 1);

  const [categories, data] = await Promise.all([
    fetchCategories(),
    fetchProducts({ category, q, minPrice, maxPrice, sort, page, pageSize: 12 }),
  ]);

  const buildPageHref = (nextPage: number) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (q) params.set('q', q);
    if (minPrice !== undefined) params.set('minPrice', String(minPrice));
    if (maxPrice !== undefined) params.set('maxPrice', String(maxPrice));
    if (sort !== 'newest') params.set('sort', sort);
    params.set('page', String(nextPage));
    return `/products?${params.toString()}`;
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="m-0 font-display text-3xl font-bold text-[var(--text)]">
          全系列商品
        </h1>
        <p className="mt-1 mb-0 text-sm text-[var(--muted)]">
          共 {data.pagination.totalItems} 項商品
          {category ? ` · 分類：${categories.find((c) => c.slug === category)?.name || category}` : ''}
          {q ? ` · 關鍵字：「${q}」` : ''}
        </p>
      </div>

      {/* Category Chips & Filter Form */}
      <search className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-4 sm:p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="商品分類篩選">
          <Link
            href="/products"
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold no-underline transition-colors',
              !category
                ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                : 'border-[var(--border-subtle)] bg-[var(--surface-alt)] text-[var(--text)] hover:border-[var(--border)]',
            )}
          >
            全部
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${encodeURIComponent(cat.slug)}${q ? `&q=${encodeURIComponent(q)}` : ''}${sort !== 'newest' ? `&sort=${sort}` : ''}`}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold no-underline transition-colors',
                category === cat.slug
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]'
                  : 'border-[var(--border-subtle)] bg-[var(--surface-alt)] text-[var(--text)] hover:border-[var(--border)]',
              )}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <form action="/products" method="get" className="grid gap-3 sm:grid-cols-[1.5fr_0.8fr_0.8fr_1fr_auto] sm:items-end">
          {category ? <input type="hidden" name="category" value={category} /> : null}
          <div>
            <label htmlFor="catalog-q" className="mb-1 block text-xs font-medium text-[var(--muted)]">
              關鍵字
            </label>
            <input
              id="catalog-q"
              name="q"
              type="search"
              defaultValue={q || ''}
              placeholder="搜尋有機棉、馬克杯、帆布…"
              className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            />
          </div>
          <div>
            <label htmlFor="catalog-min" className="mb-1 block text-xs font-medium text-[var(--muted)]">
              最低價
            </label>
            <input
              id="catalog-min"
              name="minPrice"
              type="number"
              min={0}
              inputMode="numeric"
              defaultValue={minPrice !== undefined ? String(minPrice) : ''}
              placeholder="0"
              className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm tabular-nums text-[var(--text)]"
            />
          </div>
          <div>
            <label htmlFor="catalog-max" className="mb-1 block text-xs font-medium text-[var(--muted)]">
              最高價
            </label>
            <input
              id="catalog-max"
              name="maxPrice"
              type="number"
              min={0}
              inputMode="numeric"
              defaultValue={maxPrice !== undefined ? String(maxPrice) : ''}
              placeholder="5000"
              className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm tabular-nums text-[var(--text)]"
            />
          </div>
          <div>
            <label htmlFor="catalog-sort" className="mb-1 block text-xs font-medium text-[var(--muted)]">
              排序
            </label>
            <select
              id="catalog-sort"
              name="sort"
              defaultValue={sort}
              className="h-10 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]"
            >
              <option value="newest">最新上架</option>
              <option value="price_asc">價格由低至高</option>
              <option value="price_desc">價格由高至低</option>
            </select>
          </div>
          <div className="flex gap-2">
            <Button type="submit" variant="primary" size="md">
              <Search className="h-4 w-4" aria-hidden="true" />
              套用
            </Button>
            <Link href="/products" className={buttonClasses('outline', 'md')}>
              清除
            </Link>
          </div>
        </form>
      </search>

      {/* Product Grid */}
      {data.items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] px-6 py-16 text-center">
          <p className="m-0 text-base font-semibold text-[var(--text)]">找不到符合條件的商品</p>
          <p className="mt-1 mb-5 text-sm text-[var(--muted)]">試試放寬價格區間或清除搜尋關鍵字。</p>
          <Link href="/products" className={buttonClasses('outline', 'sm')}>
            檢視全部商品
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((product, idx) => (
            <ProductCard key={product.id} product={product} lazy={idx >= 3} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {data.pagination.totalPages > 1 ? (
        <nav aria-label="商品分頁" className="flex items-center justify-center gap-3 pt-4">
          {page > 1 ? (
            <Link href={buildPageHref(page - 1)} className={buttonClasses('outline', 'sm')}>
              上一頁
            </Link>
          ) : null}
          <span className="text-sm text-[var(--muted)] tabular-nums">
            第 {data.pagination.page} / {data.pagination.totalPages} 頁
          </span>
          {page < data.pagination.totalPages ? (
            <Link href={buildPageHref(page + 1)} className={buttonClasses('outline', 'sm')}>
              下一頁
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
