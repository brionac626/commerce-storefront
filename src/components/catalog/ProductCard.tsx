import Link from 'next/link';
import type { Product } from '@/api/server';
import { formatMoney, getProductImages, getProductPriceRange } from '@/lib/format';
import { Badge } from '@/components/ui/badge';

interface ProductCardProps {
  product: Product;
  lazy?: boolean;
}

export function ProductCard({ product, lazy = true }: ProductCardProps) {
  const images = getProductImages(product);
  const primaryImage = images[0];
  const priceRange = getProductPriceRange(product);
  const totalStock = product.skus
    .filter((s) => s.isActive)
    .reduce((sum, s) => sum + s.stockQty, 0);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface)] transition-colors hover:border-[var(--border)]">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[var(--surface-alt)]"
      >
        <img
          src={primaryImage}
          alt={product.title}
          width={640}
          height={480}
          loading={lazy ? 'lazy' : undefined}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        {totalStock <= 0 ? (
          <span className="absolute top-3 left-3">
            <Badge tone="err" icon="✕">售完</Badge>
          </span>
        ) : totalStock <= 5 ? (
          <span className="absolute top-3 left-3">
            <Badge tone="warn" icon="!">少量現貨</Badge>
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="m-0 text-sm font-semibold leading-snug text-[var(--text)]">
          <Link
            href={`/products/${product.slug}`}
            className="text-[var(--text)] no-underline hover:text-[var(--accent)]"
          >
            {product.title}
          </Link>
        </h3>
        {product.description ? (
          <p className="m-0 line-clamp-2 text-xs text-[var(--muted)]">{product.description}</p>
        ) : null}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <span className="text-sm font-bold tabular-nums text-[var(--text)]">
            {priceRange
              ? priceRange.min === priceRange.max
                ? formatMoney({ amountMinor: priceRange.min, currency: priceRange.currency })
                : `${formatMoney({ amountMinor: priceRange.min, currency: priceRange.currency })} 起`
              : '—'}
          </span>
          <span className="text-xs text-[var(--muted)]">
            {product.skus.filter((s) => s.isActive).length} 種規格
          </span>
        </div>
      </div>
    </article>
  );
}
