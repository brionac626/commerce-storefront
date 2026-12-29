import { describe, expect, it, vi } from 'vitest';
import { runSingleFlightRefresh, type AuthTokenResponse } from './client';

const sampleTokens: AuthTokenResponse = {
  accessToken: 'new-storefront-access',
  refreshToken: 'new-storefront-refresh',
  expiresInSeconds: 900,
  user: {
    id: '00000000-0000-0000-0000-000000000010',
    email: 'customer@commerce.local',
    displayName: 'Demo Customer',
    role: 'customer',
    createdAt: '2026-12-29T00:00:00Z',
  },
};

describe('runSingleFlightRefresh', () => {
  it('shares a single refresh network request across concurrent 401s', async () => {
    let resolveFetch!: (value: Response) => void;
    const fetchMock = vi.fn<typeof fetch>(() => new Promise<Response>((resolve) => {
      resolveFetch = resolve;
    }));
    const onSaveTokens = vi.fn();
    const onClearTokens = vi.fn();

    const deps = {
      baseUrl: '',
      fetchImpl: fetchMock,
      getTokens: () => ({ accessToken: 'old', refreshToken: 'old-refresh' }),
      onSaveTokens,
      onClearTokens,
    };

    const p1 = runSingleFlightRefresh(deps);
    const p2 = runSingleFlightRefresh(deps);

    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveFetch(
      new Response(JSON.stringify(sampleTokens), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const [t1, t2] = await Promise.all([p1, p2]);
    expect(t1).toBe('new-storefront-access');
    expect(t2).toBe('new-storefront-access');
    expect(onSaveTokens).toHaveBeenCalledTimes(1);
    expect(onClearTokens).not.toHaveBeenCalled();
  });

  it('clears tokens when refresh fails', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response('unauthorized', { status: 401 }));
    const onClearTokens = vi.fn();

    const token = await runSingleFlightRefresh({
      fetchImpl: fetchMock,
      getTokens: () => ({ accessToken: 'old', refreshToken: 'bad-refresh' }),
      onClearTokens,
    });

    expect(token).toBeNull();
    expect(onClearTokens).toHaveBeenCalledTimes(1);
  });
});
