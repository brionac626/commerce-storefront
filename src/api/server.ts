import createClient from 'openapi-fetch';
import type { paths, components } from './schema';

export type Category = components['schemas']['Category'];
export type Product = components['schemas']['Product'];
export type ProductListResponse = components['schemas']['ProductListResponse'];

function getInternalBaseUrl(): string {
  return (process.env.INTERNAL_API_BASE_URL || 'http://127.0.0.1:8080').replace(/\/+$/, '');
}

export function createServerApiClient() {
  return createClient<paths>({
    baseUrl: getInternalBaseUrl(),
    fetch: (input: Request) => fetch(input, { cache: 'no-store' }),
  });
}

export async function fetchCategories(): Promise<Category[]> {
  try {
    const client = createServerApiClient();
    const { data, error } = await client.GET('/api/v1/categories');
    if (error || !data) return [];
    return data.items;
  } catch {
    return [];
  }
}

export interface ProductQueryParams {
  category?: string;
  q?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  page?: number;
  pageSize?: number;
}

export async function fetchProducts(params: ProductQueryParams = {}): Promise<ProductListResponse> {
  const empty: ProductListResponse = {
    items: [],
    pagination: { page: params.page || 1, pageSize: params.pageSize || 20, totalItems: 0, totalPages: 1 },
  };
  try {
    const client = createServerApiClient();
    const { data, error } = await client.GET('/api/v1/products', {
      params: {
        query: {
          category: params.category || undefined,
          q: params.q || undefined,
          minPrice: params.minPrice,
          maxPrice: params.maxPrice,
          sort: params.sort || 'newest',
          page: params.page || 1,
          pageSize: params.pageSize || 20,
        },
      },
    });
    if (error || !data) return empty;
    return data;
  } catch {
    return empty;
  }
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  try {
    const client = createServerApiClient();
    const { data, error } = await client.GET('/api/v1/products/{slug}', {
      params: { path: { slug } },
    });
    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}
