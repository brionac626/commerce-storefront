import Link from 'next/link';
import { ArrowRight, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { getRuntimeBrandConfig } from '@/config/brand';
import { fetchCategories, fetchProducts } from '@/api/server';
import { ProductCard } from '@/components/catalog/ProductCard';
import { buttonClasses } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

const FEATURED_CATEGORY_IMAGES: Record<string, string> = {
  apparel: '/images/merino-knit-cardigan.jpg',
  accessories: '/images/canvas-commuter-tote.jpg',
  'home-living': '/images/stoneware-pour-over-mug.jpg',
};

export default async function HomePage() {
  const brand = getRuntimeBrandConfig();
  const [categories, productList] = await Promise.all([
    fetchCategories(),
    fetchProducts({ sort: 'newest', pageSize: 8 }),
  ]);

  const curatedSlugs = new Set(['apparel', 'accessories', 'home-living']);
  const primaryCategories = categories.filter((c) => curatedSlugs.has(c.slug));
  const displayCategories = primaryCategories.length > 0 ? primaryCategories : categories.slice(0, 3);
  const featuredProducts = productList.items.slice(0, 6);

  return (
    <div>
      {/* Editorial Split Hero */}
      <section className="border-b border-[var(--border-subtle)] bg-[var(--surface)]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:py-20 lg:px-8">
          <div className="space-y-6">
            <p className="m-0 text-xs font-bold tracking-[0.18em] uppercase text-[var(--accent)]">
              {brand.hero.eyebrow}
            </p>
            <h1 className="m-0 font-display text-4xl font-bold leading-tight tracking-tight text-[var(--text)] sm:text-5xl">
              {brand.hero.title}
            </h1>
            <p className="m-0 max-w-xl text-base leading-relaxed text-[var(--muted)]">
              {brand.hero.description}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/products" className={buttonClasses('primary', 'lg')}>
                {brand.hero.ctaPrimary}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={brand.dataBrand === 'terracotta' ? '/products?category=home-living' : '/products?category=apparel'}
                className={buttonClasses('outline', 'lg')}
              >
                {brand.hero.ctaSecondary}
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-alt)]">
            <img
              src={brand.hero.imageSrc}
              alt={brand.hero.imageAlt}
              width={1280}
              height={720}
              fetchPriority="high"
              className="aspect-[16/10] h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Curated Categories */}
      {displayCategories.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="m-0 font-display text-2xl font-bold text-[var(--text)]">
              {brand.categoriesHeading}
            </h2>
            <Link
              href="/products"
              className="text-sm font-semibold text-[var(--accent)] no-underline hover:underline"
            >
              全部商品 →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            {displayCategories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="group relative block overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] no-underline"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[var(--surface-alt)]">
                  <img
                    src={FEATURED_CATEGORY_IMAGES[cat.slug] || brand.hero.imageSrc}
                    alt={cat.name}
                    width={640}
                    height={480}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex items-center justify-between px-4 py-3.5">
                  <span className="font-display text-base font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                    {cat.name}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[var(--muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--accent)]" aria-hidden="true" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="m-0 font-display text-2xl font-bold text-[var(--text)]">
              {brand.featuredHeading}
            </h2>
            <p className="mt-1 mb-0 text-sm text-[var(--muted)]">{brand.featuredSubheading}</p>
          </div>
          <Link href="/products" className={buttonClasses('outline', 'sm')}>
            查看完整目錄
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--muted)]">
            目前尚未載入商品資料，請確認 commerce-core 已啟動並完成 Seed。
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} lazy />
            ))}
          </div>
        )}
      </section>

      {/* Brand Value Strip */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-8 md:grid-cols-3">
          <div className="flex items-start gap-3.5">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h3 className="m-0 text-sm font-bold text-[var(--text)]">White-Label 單品牌範本</h3>
              <p className="mt-1 mb-0 text-xs leading-relaxed text-[var(--muted)]">
                透過 BRAND_PRESET 與 CSS Design Tokens，免改業務元件即可切換完整品牌視覺。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h3 className="m-0 text-sm font-bold text-[var(--text)]">防超賣交易與冪等保證</h3>
              <p className="mt-1 mb-0 text-xs leading-relaxed text-[var(--muted)]">
                後端單一 PostgreSQL Transaction 鎖庫存並搭配 Idempotency-Key 防止重複結帳。
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Layers className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <div>
              <h3 className="m-0 text-sm font-bold text-[var(--text)]">純 Mock 金流微服務閉環</h3>
              <p className="mt-1 mb-0 text-xs leading-relaxed text-[var(--muted)]">
                導轉至獨立模擬結帳頁並透過 HMAC-SHA256 非同步 Webhook 更新訂單狀態。
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
