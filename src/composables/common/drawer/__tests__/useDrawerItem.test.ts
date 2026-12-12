import type { EffectScope, Ref } from 'vue';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import { flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, effectScope, ref } from 'vue';

import { useDrawerItem } from '../useDrawerItem';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({
  useCommonSnackbar: () => ({ showAPIErrorSnackbar: vi.fn() }),
}));

/** A drawer item whose id is an object, as a discover title is. */
interface Title {
  key: string;
}

const fetchTitle = vi.fn<(title: Title) => Promise<string>>();
const scopes: EffectScope[] = [];

/**
 * Runs the drawer item inside an app that provides the query client.
 * @param title - The shown title.
 * @param isShown - Whether the drawer is open.
 * @returns The drawer item state.
 */
const useTitleDrawer = (title: Ref<Title | null>, isShown: Ref<boolean>) => {
  const app = createApp({});
  app.use(VueQueryPlugin, { queryClient });

  const scope = effectScope();
  scopes.push(scope);

  return app.runWithContext(() =>
    scope.run(() =>
      useDrawerItem<Title, string>({
        id: title,
        isShown,
        getQueryKey: (shown) => ['testDrawerItem', shown?.key ?? null],
        fetch: fetchTitle,
      }),
    ),
  )!;
};

describe('useDrawerItem', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    queryClient.clear();
  });

  afterEach(() => {
    for (const scope of scopes.splice(0)) {
      scope.stop();
    }
  });

  it('fetches the item only once the drawer opens', async () => {
    fetchTitle.mockResolvedValue('Titan details');
    const isShown = ref<boolean>(false);
    const { item } = useTitleDrawer(ref({ key: 'titan' }), isShown);
    await flushPromises();

    expect(fetchTitle).not.toHaveBeenCalled();

    isShown.value = true;
    await flushPromises();

    expect(fetchTitle).toHaveBeenCalledWith({ key: 'titan' });
    expect(item.value).toBe('Titan details');
  });

  it('keeps the previous item while a newly picked one loads', async () => {
    fetchTitle.mockResolvedValueOnce('Titan details');
    const title = ref<Title | null>({ key: 'titan' });
    const { item, isSwitching } = useTitleDrawer(title, ref(true));
    await flushPromises();

    let resolve!: (details: string) => void;
    fetchTitle.mockReturnValueOnce(new Promise<string>((done) => (resolve = done)));
    title.value = { key: 'vinland' };
    await flushPromises();

    expect(item.value).toBe('Titan details');
    expect(isSwitching.value).toBe(true);

    resolve('Vinland details');
    await flushPromises();

    expect(item.value).toBe('Vinland details');
    expect(isSwitching.value).toBe(false);
  });

  it('shows nothing, not the previous item, while an item opened in a closed drawer loads', async () => {
    fetchTitle.mockResolvedValueOnce('Titan details');
    const title = ref<Title | null>({ key: 'titan' });
    const isShown = ref<boolean>(true);
    const { item, isSwitching } = useTitleDrawer(title, isShown);
    await flushPromises();

    isShown.value = false;
    let resolve!: (details: string) => void;
    fetchTitle.mockReturnValueOnce(new Promise<string>((done) => (resolve = done)));
    // Openers set the title first, then open the drawer
    title.value = { key: 'vinland' };
    isShown.value = true;
    await flushPromises();

    expect(item.value).toBeNull();
    expect(isSwitching.value).toBe(false);

    resolve('Vinland details');
    await flushPromises();

    expect(item.value).toBe('Vinland details');
  });

  it('returns to the previous item when a newly picked one fails to load', async () => {
    const titan = { key: 'titan' };
    fetchTitle.mockResolvedValueOnce('Titan details');
    const title = ref<Title | null>(titan);
    const { item } = useTitleDrawer(title, ref(true));
    await flushPromises();

    fetchTitle.mockRejectedValueOnce(new Error('not found'));
    title.value = { key: 'gone' };
    await flushPromises();

    expect(title.value).toStrictEqual(titan);
    expect(item.value).toBe('Titan details');
  });
});
