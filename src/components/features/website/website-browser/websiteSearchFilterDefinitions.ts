import type { WebsiteSearchFilters } from './WebsiteSearchFilters';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';

import { useTagOptions } from '@/composables/tag/useTagOptions';
import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import { TagType } from '@/enums/tag/TagType';

/** The filters of the website search, in drawer and URL order. */
export const websiteSearchFilterDefinitions: SearchFilterDefinition<keyof WebsiteSearchFilters>[] = [
  {
    key: 'tag',
    type: SearchFilterType.Chips,
    param: 'tag',
    title: 'website.tagsFilter',
    hint: { keypath: 'website.tagMatchesEvery', include: 'every', exclude: 'none' },
    api: { include: 'tags.id', exclude: 'exclude_tags' },
    useOptions: () => useTagOptions(TagType.Website),
    emptyText: 'tag.none',
  },
];
