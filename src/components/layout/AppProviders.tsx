'use client';

import type { ReactNode } from 'react';
import type { BrandConfig } from '@/config/brand';
import { BrandProvider } from '@/context/BrandContext';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/components/ui/toast';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { CartDrawer } from '@/components/cart/CartDrawer';

export function AppProviders({ brand, children }: { brand: BrandConfig; children: ReactNode }) {
  return (
    <BrandProvider brand={brand}>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <SiteHeader />
            <main className="min-h-[60vh]">{children}</main>
            <CartDrawer />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrandProvider>
  );
}
