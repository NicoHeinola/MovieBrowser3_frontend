import type { Show } from '@/interfaces/api/models/Show';
import type { EffectScope } from 'vue';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import { flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, effectScope, reactive } from 'vue';

import { showService } from '@/services/show/showService';
import { useTorrentsTarget } from '../useTorrentsTarget';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const route = reactive<{ query: Record<string, string | undefined> }>({ query: {} });
const push = vi.fn();
const replace = vi.fn();
const handOff = vi.fn();

// The real module stays for the app's i18n plugin; only the composable is stubbed
vi.mock('vue-i18n', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useI18n: () => ({ t: (key: string) => key }),
}));
vi.mock('vue-router', () => ({ useRoute: () => route, useRouter: () => ({ push, replace }) }));
vi.mock('../useDownloadHandoff', () => ({ useDownloadHandoff: () => ({ handOff }) }));
vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({
  useCommonSnackbar: () => ({ showAPIErrorSnackbar: vi.fn() }),
}));
vi.mock('@/services/show/showService', () => ({ showService: { get: vi.fn() } }));

const SHOW = {
  id: 7,
  titles: [{ title: 'Attack on Titan', is_primary: true }],
  card_image_url: 'show.jpg',
} as unknown as Show;

const DRAFT_QUERY = {
  draft: 'k3y',
  draft_title: 'Frieren',
  draft_image: 'draft.jpg',
  draft_template: 'https://anilist.co/anime/154587',
};

const scopes: EffectScope[] = [];

/**
 * Runs the composable inside an app with Vue Query, as a page would.
 * @returns What the composable returns.
 */
const mountTarget = () => {
  const app = createApp({});
  app.use(VueQueryPlugin, { queryClient });

  const scope = effectScope();
  scopes.push(scope);

  return app.runWithContext(() => scope.run(() => useTorrentsTarget()))!;
};

describe('useTorrentsTarget', () => {
  beforeEach(() => {
    vi.mocked(showService.get).mockResolvedValue(SHOW);
  });

  afterEach(() => {
    for (const scope of scopes.splice(0)) {
      scope.stop();
    }

    queryClient.clear();
    route.query = {};
    vi.clearAllMocks();
  });

  it('has no target without one in the URL', async () => {
    const { target } = mountTarget();
    await flushPromises();

    expect(target.value).toBeNull();
    expect(showService.get).not.toHaveBeenCalled();
  });

  it.each(['', '0', '-3', '1e3', 'abc'])('has no target and loads nothing for the show id "%s"', async (showId) => {
    route.query = { show: showId };
    const { target } = mountTarget();
    await flushPromises();

    expect(target.value).toBeNull();
    expect(showService.get).not.toHaveBeenCalled();
  });

  it('hands the downloads of a library show to its editor, and opens the editor here when this tab stays', async () => {
    route.query = { show: '7' };
    const { target } = mountTarget();
    await flushPromises();

    expect(target.value).toMatchObject({ name: 'Attack on Titan', imageUrl: 'show.jpg' });

    await target.value!.add([1, 2]);
    expect(handOff).toHaveBeenCalledWith(7, [1, 2]);
    expect(push).toHaveBeenCalledWith({
      name: 'admin-show-edit',
      params: { showId: 7 },
      query: { download: ['1', '2'] },
    });
  });

  it('hands the downloads of a new show to its open tab, without opening a second new show', async () => {
    route.query = DRAFT_QUERY;
    handOff.mockResolvedValue(true);
    const { target } = mountTarget();

    expect(target.value).toMatchObject({ name: 'Frieren', imageUrl: 'draft.jpg' });

    await target.value!.add([3]);
    expect(handOff).toHaveBeenCalledWith('k3y', [3]);
    expect(push).not.toHaveBeenCalled();
  });

  it('starts the new show again from its template when its tab is gone', async () => {
    route.query = DRAFT_QUERY;
    handOff.mockResolvedValue(false);
    const { target } = mountTarget();

    await target.value!.add([3]);
    expect(push).toHaveBeenCalledWith({
      name: 'admin-show-new',
      query: { template: DRAFT_QUERY.draft_template, download: ['3'] },
    });
  });

  it('names a new show without a title', () => {
    route.query = { draft: 'k3y' };

    expect(mountTarget().target.value).toMatchObject({ name: 'showEditor.newLabel', imageUrl: null });
  });

  it('lets a library show win over a new show', async () => {
    route.query = { show: '7', ...DRAFT_QUERY };
    const { target } = mountTarget();

    // Not the draft either while the show loads
    expect(target.value).toBeNull();
    await flushPromises();
    expect(target.value?.name).toBe('Attack on Titan');
  });

  it('clears both targets from the URL and keeps the rest', async () => {
    route.query = { show: '7', draft: 'k3y', q: 'titan' };
    const { clearTarget } = mountTarget();

    await clearTarget();

    // `toEqual` skips undefined params, as Vue Router does
    expect(replace.mock.lastCall).toEqual([{ query: { q: 'titan' } }]);
  });
});
