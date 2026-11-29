import type { Tag } from '@/interfaces/api/models/Tag';
import type { EffectScope } from 'vue';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import { flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, effectScope } from 'vue';

import { TagType } from '@/enums/tag/TagType';
import { tagService } from '@/services/tag/tagService';
import { useTagSearch } from '../useTagSearch';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({
  useCommonSnackbar: () => ({ showAPIErrorSnackbar: vi.fn() }),
}));

vi.mock('@/services/tag/tagService', () => ({
  tagService: {
    list: vi.fn(),
  },
}));

const tag: Tag = { id: 8, name: 'docs', taggables_count: 3 };

const scopes: EffectScope[] = [];

/**
 * Runs the tag search for one tag type inside an app that provides the query client, and waits for the first load. No router: the
 * tag search stays out of the URL.
 * @param type - The tags to list.
 * @returns The tag search state.
 */
const setupSearch = async (type = TagType.Website) => {
  const app = createApp({});
  app.use(VueQueryPlugin, { queryClient });

  const scope = effectScope();
  scopes.push(scope);

  const search = app.runWithContext(() => scope.run(() => useTagSearch(type)))!;
  await flushPromises();

  return search;
};

describe('useTagSearch', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    queryClient.clear();
    vi.mocked(tagService.list).mockResolvedValue({
      data: [tag],
      meta: { current_page: 1, last_page: 1, per_page: 1, total: 1 },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    for (const scope of scopes.splice(0)) {
      scope.stop();
    }
  });

  it('lists 50 tags per page by name', async () => {
    const { tags, totalPages } = await setupSearch();

    expect(tagService.list).toHaveBeenCalledWith(TagType.Website, {
      filter: undefined,
      sort: 'name',
      page: { number: 1, size: 50 },
    });
    expect(tags.value).toEqual([tag]);
    expect(totalPages.value).toBe(1);
  });

  it('searches by the trimmed term, sorted as the table asks, from the first page', async () => {
    vi.useFakeTimers();
    const { searchInput, sort, page } = await setupSearch();

    page.value = 2;
    sort.value = '-name';
    searchInput.value = ' doc ';
    await flushPromises();
    vi.advanceTimersByTime(300);
    await flushPromises();

    expect(vi.mocked(tagService.list).mock.lastCall).toEqual([
      TagType.Website,
      {
        filter: { search: 'doc' },
        sort: '-name',
        page: { number: 1, size: 50 },
      },
    ]);
  });

  it('keeps each tag type in its own cache entry', async () => {
    await setupSearch(TagType.Website);
    vi.mocked(tagService.list).mockClear();

    await setupSearch(TagType.ShowEntryLink);

    expect(tagService.list).toHaveBeenCalledWith(TagType.ShowEntryLink, expect.anything());
  });
});
