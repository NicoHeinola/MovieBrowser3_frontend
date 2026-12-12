import type { Show } from '@/interfaces/api/models/Show';
import type { ShowTemplate } from '@/interfaces/api/models/ShowTemplate';
import type { EffectScope } from 'vue';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import { flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, effectScope, reactive } from 'vue';

import { showService } from '@/services/show/showService';
import { showTemplateService } from '@/services/show/showTemplateService';
import { useTorrentsTarget } from '../useTorrentsTarget';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const route = reactive<{ query: Record<string, string | undefined> }>({ query: {} });
const push = vi.fn();
const replace = vi.fn();
const handOff = vi.fn();

vi.mock('vue-router', () => ({ useRoute: () => route, useRouter: () => ({ push, replace }) }));
vi.mock('../useDownloadHandoff', () => ({ useDownloadHandoff: () => ({ handOff }) }));
vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({
  useCommonSnackbar: () => ({ showAPIErrorSnackbar: vi.fn() }),
}));
vi.mock('@/services/show/showService', () => ({ showService: { get: vi.fn() } }));
vi.mock('@/services/show/showTemplateService', () => ({ showTemplateService: { get: vi.fn() } }));

const SHOW = {
  id: 7,
  titles: [{ title: 'Attack on Titan', is_primary: true }],
  card_image_url: 'show.jpg',
} as unknown as Show;

const TEMPLATE = {
  titles: ['Frieren'],
  card_image_url: 'template.jpg',
  source_url: 'https://anilist.co/anime/154587',
} as unknown as ShowTemplate;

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
    vi.mocked(showTemplateService.get).mockResolvedValue(TEMPLATE);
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
    expect(showTemplateService.get).not.toHaveBeenCalled();
  });

  it.each(['', '0', '-3', '1e3', 'abc'])('has no target and loads nothing for the show id "%s"', async (showId) => {
    route.query = { show: showId };
    const { target } = mountTarget();
    await flushPromises();

    expect(target.value).toBeNull();
    expect(showService.get).not.toHaveBeenCalled();
  });

  it('hands the downloads of a library show to its editor', async () => {
    route.query = { show: '7' };
    const { target } = mountTarget();
    await flushPromises();

    expect(target.value).toMatchObject({ name: 'Attack on Titan', imageUrl: 'show.jpg', isNewShow: false });

    await target.value!.add([1, 2]);
    expect(handOff).toHaveBeenCalledWith(7, [1, 2]);
  });

  it('opens the new show editor from the template with the downloads', async () => {
    route.query = { new_show: TEMPLATE.source_url };
    const { target } = mountTarget();
    await flushPromises();

    expect(target.value).toMatchObject({ name: 'Frieren', imageUrl: 'template.jpg', isNewShow: true });

    await target.value!.add([3]);
    expect(push).toHaveBeenCalledWith({
      name: 'admin-show-new',
      query: { template: TEMPLATE.source_url, download: ['3'] },
    });
  });

  it('lets a library show win over a new show, without loading the template', async () => {
    route.query = { show: '7', new_show: TEMPLATE.source_url };
    const { target } = mountTarget();
    await flushPromises();

    expect(target.value?.isNewShow).toBe(false);
    expect(showTemplateService.get).not.toHaveBeenCalled();
  });

  it('clears both targets from the URL and keeps the rest', async () => {
    route.query = { show: '7', new_show: TEMPLATE.source_url, q: 'titan' };
    const { clearTarget } = mountTarget();

    await clearTarget();

    expect(replace).toHaveBeenCalledWith({ query: { show: undefined, new_show: undefined, q: 'titan' } });
  });
});
