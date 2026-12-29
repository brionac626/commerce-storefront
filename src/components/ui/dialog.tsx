'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from './button';

export interface NativeDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  variant?: 'modal' | 'drawer-right' | 'drawer-left';
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/**
 * Accessible modal & slide-over drawer powered by the native <dialog> element
 * following Modern Web Guidance (no redundant role="dialog"/aria-modal, native Esc,
 * focus restoration, and bounding-box backdrop light dismiss).
 */
export function NativeDialog({
  open,
  onClose,
  title,
  description,
  variant = 'modal',
  children,
  footer,
  className,
}: NativeDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const variantClass =
    variant === 'drawer-right'
      ? 'store-drawer-right'
      : variant === 'drawer-left'
        ? 'store-drawer-left'
        : 'store-modal';

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>, el: HTMLDialogElement) => {
    const r = el.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={cn(variantClass, className)}
      onClose={(e) => {
        e.currentTarget.returnValue = '';
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutside(e, e.currentTarget);
      }}
      onPointerUp={(e) => {
        if (pressedOutsideRef.current && isOutside(e, e.currentTarget)) {
          e.currentTarget.close();
        }
        pressedOutsideRef.current = false;
      }}
    >
      <div className="flex h-full flex-col">
        <header className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="min-w-0">
            <h2 id={titleId} className="m-0 text-base font-bold text-[var(--text)]">
              {title}
            </h2>
            {description ? (
              <p className="mt-0.5 mb-0 text-xs text-[var(--muted)]">{description}</p>
            ) : null}
          </div>
          <Button
            variant="ghost"
            size="icon"
            aria-label="關閉對話框"
            onClick={() => ref.current?.close()}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? (
          <footer className="border-t border-[var(--border-subtle)] bg-[var(--surface)] px-5 py-4">
            {footer}
          </footer>
        ) : null}
      </div>
    </dialog>
  );
}
