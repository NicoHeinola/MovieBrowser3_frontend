import type { AppVersion } from '@/interfaces/api/models/AppVersion';
import type { EffectScope, Ref } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { effectScope, ref } from 'vue';

import { UpdateCheckResult } from '../UpdateCheckResult';
import { useUpdateNotice } from '../useUpdateNotice';

const data: Ref<AppVersion | undefined> = ref<AppVersion | undefined>(undefined);
const useQuery = vi.fn(() => ({ data, error: ref(null) }));

const queryClient = { cancelQueries: vi.fn(), setQueryData: vi.fn() };
const get = vi.fn();

vi.mock('@tanstack/vue-query', () => ({
  useQuery: (options: unknown) => useQuery(options),
  useQueryClient: () => queryClient,
}));

vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({
  useCommonSnackbar: () => ({ showAPIErrorSnackbar: vi.fn() }),
}));

vi.mock('@/services/version/appVersionService', () => ({
  appVersionService: { get: (isRefresh: boolean) => get(isRefresh) },
}));

const authStore = { isAuthenticated: true, isAdmin: true };

vi.mock('@/stores/auth/useAuthStore', () => ({
  useAuthStore: () => authStore,
}));

const scopes: EffectScope[] = [];

/**
 * Builds an app-version payload. The frontend release is unknown unless given, since the running frontend version
 * comes from `package.json`.
 * @param latest - The newest backend release.
 * @param frontend - The newest frontend release.
 * @returns The payload.
 */
const createAppVersion = (latest: string | null, frontend: string | null = null): AppVersion => ({
  backend: { current: '1.1.0', latest, release_url: latest ? `https://example.com/v${latest}` : null },
  frontend: { latest: frontend, release_url: null },
});

/**
 * Runs the composable inside an effect scope, like a component setup would.
 * @returns The composable's public surface.
 */
const setup = () => {
  const scope = effectScope();
  scopes.push(scope);

  return scope.run(() => useUpdateNotice())!;
};

describe('useUpdateNotice', () => {
  afterEach(() => {
    for (const scope of scopes.splice(0)) scope.stop();
    data.value = undefined;
    vi.clearAllMocks();
    authStore.isAuthenticated = true;
    authStore.isAdmin = true;
  });

  it('checks once per page load without retrying', () => {
    setup();

    expect(useQuery).toHaveBeenCalledWith(expect.objectContaining({ staleTime: Infinity, retry: false }));
    expect(useQuery).not.toHaveBeenCalledWith(expect.objectContaining({ refetchInterval: expect.anything() }));
  });

  it.each([
    [true, true, true],
    [true, false, false],
    [false, false, false],
  ])('logged in %s, admin %s: checks for updates %s', (isAuthenticated, isAdmin, isEnabled) => {
    authStore.isAuthenticated = isAuthenticated;
    authStore.isAdmin = isAdmin;
    setup();

    const [options] = useQuery.mock.calls[0] as unknown as [{ enabled: { value: boolean } }];

    expect(options.enabled.value).toBe(isEnabled);
  });

  it('shows nothing before the check answers or when GitHub was unreachable', () => {
    const { update } = setup();

    expect(update.value).toBeNull();

    data.value = createAppVersion(null);

    expect(update.value).toBeNull();
  });

  it('offers a newer release', () => {
    data.value = createAppVersion('1.2.0');

    expect(setup().update.value?.backendReleaseUrl).toBe('https://example.com/v1.2.0');
  });

  it('follows a newer release from the next check', () => {
    data.value = createAppVersion('1.2.0');
    const { update } = setup();

    data.value = createAppVersion('1.3.0');

    expect(update.value?.backendReleaseUrl).toBe('https://example.com/v1.3.0');
  });

  it.each([
    ['1.2.0', '0.0.1', UpdateCheckResult.Available],
    ['1.1.0', '0.0.1', UpdateCheckResult.UpToDate],
    [null, '0.0.1', UpdateCheckResult.Failed],
  ])('on request, backend %s and frontend %s: %s', async (backend, frontend, result) => {
    get.mockResolvedValue(createAppVersion(backend, frontend));

    await expect(setup().checkForUpdates()).resolves.toBe(result);
    expect(get).toHaveBeenCalledWith(true);
  });

  it('keeps the earlier release of a half that GitHub did not answer', async () => {
    get.mockResolvedValue(createAppVersion(null, '2.0.0'));

    await setup().checkForUpdates();

    const merge = queryClient.setQueryData.mock.calls[0]![1] as (previous: AppVersion) => AppVersion;
    const merged = merge(createAppVersion('1.2.0', '1.0.0'));

    expect([merged.backend.latest, merged.frontend.latest]).toEqual(['1.2.0', '2.0.0']);
  });

  it('stops loading when the request fails', async () => {
    get.mockRejectedValue(new Error('offline'));
    const { checkForUpdates, isChecking } = setup();

    await expect(checkForUpdates()).rejects.toThrow('offline');
    expect(isChecking.value).toBe(false);
  });
});
