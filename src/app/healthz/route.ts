import { NextResponse } from 'next/server';
import { getRuntimeBrandConfig } from '@/config/brand';

export const dynamic = 'force-dynamic';

export function GET() {
  const brand = getRuntimeBrandConfig();
  return NextResponse.json({
    status: 'ok',
    service: 'commerce-storefront',
    brandPreset: brand.id,
    brandName: brand.name,
  });
}
