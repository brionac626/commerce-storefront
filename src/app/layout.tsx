import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getRuntimeBrandConfig } from '@/config/brand';
import { AppProviders } from '@/components/layout/AppProviders';
import { SiteFooter } from '@/components/layout/SiteFooter';
import './globals.css';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const brand = getRuntimeBrandConfig();
  return {
    metadataBase: new URL(brand.siteUrl),
    title: {
      default: brand.seo.defaultTitle,
      template: brand.seo.titleTemplate,
    },
    description: brand.seo.defaultDescription,
    icons: {
      icon: '/favicon.svg',
    },
    openGraph: {
      title: brand.seo.defaultTitle,
      description: brand.seo.defaultDescription,
      type: 'website',
      locale: 'zh_TW',
      siteName: brand.name,
      images: [brand.hero.imageSrc],
    },
  };
}

const themeBootstrapScript = `
(function () {
  try {
    var saved = localStorage.getItem('commerce_storefront_theme');
    var theme = saved === 'dark' || saved === 'light'
      ? saved
      : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const brand = getRuntimeBrandConfig();

  return (
    <html
      lang="zh-TW"
      data-brand={brand.dataBrand}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <AppProviders brand={brand}>{children}</AppProviders>
        <SiteFooter brand={brand} />
      </body>
    </html>
  );
}
