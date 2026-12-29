import type { BrandConfig } from '@/config/brand';

export function BrandLogo({ brand }: { brand: Pick<BrandConfig, 'dataBrand' | 'name' | 'shortName'> }) {
  if (brand.dataBrand === 'terracotta') {
    return (
      <span className="inline-flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="grid h-8 w-8 shrink-0 place-items-center rounded border-2 border-[var(--accent)] bg-[var(--accent-soft)] font-display text-sm font-bold text-[var(--accent)]"
        >
          {brand.shortName}
        </span>
        <span className="font-display text-base font-bold tracking-wide text-[var(--text)]">
          {brand.name}
        </span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="6" fill="var(--accent)" />
        <path
          d="M9.5 22.5L16 8.5l6.5 14M12 18h8"
          fill="none"
          stroke="var(--accent-fg)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-display text-base font-semibold tracking-wider text-[var(--text)]">
        {brand.name}
      </span>
    </span>
  );
}
