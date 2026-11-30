import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';
import type { PaginatedResponse } from '@/interfaces/api/responses/PaginatedResponse';
import type { SearchFilterOption } from '@/interfaces/common/search/SearchFilterOption';
import { computed } from 'vue';

import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { TagQueryKey } from '@/enums/tag/tagQueryKey';
import { tagService } from '@/services/tag/tagService';

/**
 * Provides a filter chip for every tag of one type, with its count when the backend sends one, and its icon when it has
 * one.
 * @param type - The tags to offer.
 * @returns The options and their loading state.
 */
export const useTagOptions = (type: TagType) => {
  const tagsQuery = useAPIQuery<PaginatedResponse<Tag>>({
    queryKey: [TagQueryKey.FilterTags, type],
    queryFn: async () => {
      return await tagService.list(type, {
        sort: 'name',
        page: { number: 0, size: 0 },
      });
    },
    placeholderData: (previousData) => previousData,
  });

  return {
    options: computed<SearchFilterOption[]>(() =>
      (tagsQuery.data.value?.data ?? []).map((tag) => ({
        value: String(tag.id),
        text: tag.taggables_count === undefined ? tag.name : `${tag.name} (${tag.taggables_count})`,
        icon: tag.icon ?? undefined,
      })),
    ),
    isPending: tagsQuery.isPending,
  };
};
