import { describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';

import { TagQueryKey } from '@/enums/tag/tagQueryKey';
import { TagType } from '@/enums/tag/TagType';
import { tagService } from '@/services/tag/tagService';
import { useTagOptions } from '../useTagOptions';

const data = ref<unknown>(undefined);
const isPending = ref(true);
let queryFn: () => Promise<unknown>;
let queryKey: unknown[];

vi.mock('@/composables/common/api/useAPIQuery', () => ({
  useAPIQuery: (options: { queryKey: unknown[]; queryFn: () => Promise<unknown> }) => {
    queryFn = options.queryFn;
    queryKey = options.queryKey;

    return { data, isPending };
  },
}));

vi.mock('@/services/tag/tagService', () => ({ tagService: { list: vi.fn() } }));

describe('useTagOptions', () => {
  it('loads every tag of its type by name and shows its count when the backend sends one', async () => {
    const options = useTagOptions(TagType.ShowEntryLink);
    await queryFn();

    expect(queryKey).toEqual([TagQueryKey.FilterTags, TagType.ShowEntryLink]);
    expect(tagService.list).toHaveBeenCalledWith(TagType.ShowEntryLink, {
      sort: 'name',
      page: { number: 0, size: 0 },
    });
    expect(options.isPending).toBe(isPending);

    data.value = {
      data: [
        { id: 1, name: 'News', taggables_count: 3 },
        { id: 2, name: 'Blogs' },
      ],
    };
    expect(options.options.value).toEqual([
      { value: '1', text: 'News (3)' },
      { value: '2', text: 'Blogs' },
    ]);
  });
});
