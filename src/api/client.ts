import createClient from 'openapi-fetch';
import type { paths, components } from './schema';
import { clearStoredAuth, loadStoredAuth, saveStoredAuth } from './auth-storage';

export type AuthTokenResponse = components['schemas']['AuthTokenResponse'];
export type CartDTO = components['schemas']['Cart'];

let refreshPromise: Promise<string | null> | null = null;
let onAuthExpiredHandler: (() => void) | null = null;

export function setOnAuthExpired(handler: () => void): void {
  onAuthExpiredHandler = handler;
}

export interface RefreshDeps {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  getTokens?: () => { accessToken: string; refreshToken: string } | null;
  onSaveTokens?: (tokens: AuthTokenResponse) => void;
  onClearTokens?: () => void;
}

/**
 * Single-flight JWT refresh runner ensuring concurrent 401 responses share one
 * POST /api/v1/auth/refresh request (avoiding refresh-token rotation races).
 */
export function runSingleFlightRefresh(deps: RefreshDeps = {}): Promise<string | null> {
  if (refreshPromise) return refreshPromise;

  const baseUrl = deps.baseUrl ?? '';
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const getTokens = deps.getTokens ?? (() => loadStoredAuth());
  const onSaveTokens = deps.onSaveTokens ?? ((res) => saveStoredAuth({
    accessToken: res.accessToken,
    refreshToken: res.refreshToken,
    user: res.user,
  }));
  const onClearTokens = deps.onClearTokens ?? (() => {
    clearStoredAuth();
    onAuthExpiredHandler?.();
  });

  refreshPromise = (async () => {
    const stored = getTokens();
    if (!stored?.refreshToken) {
      onClearTokens();
      return null;
    }
    try {
      const resp = await fetchImpl(`${baseUrl}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: stored.refreshToken }),
      });
      if (!resp.ok) {
        onClearTokens();
        return null;
      }
      const data = (await resp.json()) as AuthTokenResponse;
      onSaveTokens(data);
      return data.accessToken;
    } catch {
      onClearTokens();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export const apiFetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const req = new Request(input, init);
  const url = new URL(req.url, typeof window !== 'undefined' ? window.location.origin : 'http://127.0.0.1');
  const isAuthEndpoint =
    url.pathname === '/api/v1/auth/login' ||
    url.pathname === '/api/v1/auth/refresh' ||
    url.pathname === '/api/v1/auth/register';

  const clonedForRetry = !isAuthEndpoint ? req.clone() : null;

  const stored = loadStoredAuth();
  if (!isAuthEndpoint && stored?.accessToken && !req.headers.has('Authorization')) {
    req.headers.set('Authorization', `Bearer ${stored.accessToken}`);
  }

  const response = await globalThis.fetch(req);

  if (response.status === 401 && !isAuthEndpoint && clonedForRetry && stored?.refreshToken) {
    const newAccessToken = await runSingleFlightRefresh();
    if (newAccessToken) {
      clonedForRetry.headers.set('Authorization', `Bearer ${newAccessToken}`);
      return globalThis.fetch(clonedForRetry);
    }
  }

  return response;
};

export const api = createClient<paths>({
  baseUrl: '',
  fetch: apiFetch,
});

/**
 * Merges guest localStorage cart items into the authenticated user's server cart.
 * Calls POST /api/v1/cart/merge exposed by commerce-core.
 */
export async function mergeGuestCartApi(
  items: Array<{ skuId: string; quantity: number }>,
): Promise<CartDTO | null> {
  if (items.length === 0) return null;
  const resp = await apiFetch('/api/v1/cart/merge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items }),
  });
  if (!resp.ok) {
    return null;
  }
  return (await resp.json()) as CartDTO;
}
