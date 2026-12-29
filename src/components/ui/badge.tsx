import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import type { BadgeTone } from '@/lib/format';

const TONE_CLASSES: Record<BadgeTone, string> = {
  ok: 'bg-[var(--ok-bg)] text-[var(--ok-fg)] border-[var(--ok-bd)]',
  warn: 'bg-[var(--warn-bg)] text-[var(--warn-fg)] border-[var(--warn-bd)]',
  err: 'bg-[var(--err-bg)] text-[var(--err-fg)] border-[var(--err-bd)]',
  info: 'bg-[var(--info-bg)] text-[var(--info-fg)] border-[var(--info-bd)]',
  neutral: 'bg-[var(--surface-alt)] text-[var(--muted)] border-[var(--border-subtle)]',
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  icon?: string;
}

export function Badge({ className, tone = 'neutral', icon, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap leading-snug',
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    >
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
    </span>
  );
}
