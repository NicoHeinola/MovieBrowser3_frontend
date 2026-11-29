import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';

import { usePaginatedSearch } from '@/composables/common/search/usePaginatedSearch';
import { TagQueryKey } from '@/enums/tag/tagQueryKey';
import { tagService } from '@/services/tag/tagService';
import { createSearchFilters } from '@/utils/common/filter/createSearchFilters';

/**
 * Debounced, paginated list of one type of tags, for a tags tab. It has no filters, and stays out of the URL, which
 * the page's other tab keeps.
 * @param type - The tags to list.
 * @returns The search input, sort and page refs, the query, the page count and the tags.
 */
export const useTagSearch = (type: TagType) => {
  const filterOptions = createSearchFilters<Record<string, never>>([], 'search');

  const { items, ...search } = usePaginatedSearch<Tag, Record<string, never>>({
    queryKey: [TagQueryKey.AdminTags, type],
    list: (query) => tagService.list(type, query),
    createEmptyFilters: filterOptions.createEmptyFilters,
    getFilterParams: filterOptions.getFilterParams,
    countActiveFilters: filterOptions.countActiveFilters,
    defaultSort: 'name',
    pageSize: 50,
  });

  return {
    ...search,
    tags: items,
  };
};
