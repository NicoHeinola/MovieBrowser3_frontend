import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';
import type { AdminShowSearchFilters } from '@/interfaces/show/AdminShowSearchFilters';

import { useTagOptions } from '@/composables/tag/useTagOptions';
import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import { TagType } from '@/enums/tag/TagType';
import { showSearchFilterDefinitions } from './showSearchFilterDefinitions';

/**
 * The filters of the admin shows page: the show search's, plus the entry link tags and the ones that find episodes
 * without a video file.
 */
export const adminShowSearchFilterDefinitions: SearchFilterDefinition<keyof AdminShowSearchFilters>[] = [
  ...showSearchFilterDefinitions,
  {
    key: 'linkTag',
    type: SearchFilterType.Chips,
    param: 'link_tag',
    title: 'show.entryLinkTags',
    hint: { keypath: 'show.filterEveryIncluded', include: 'every', exclude: 'none' },
    api: { include: 'link_tags', exclude: 'exclude_link_tags' },
    useOptions: () => useTagOptions(TagType.ShowEntryLink),
    emptyText: 'tag.none',
  },
  {
    key: 'hasMissingVideoFile',
    type: SearchFilterType.Switch,
    param: 'has_missing_video_file',
    title: 'show.missingVideoFileFilter',
    label: 'show.onlyWithMissingVideoFile',
    api: { has_missing_video_file: 'true' },
  },
  {
    key: 'hasLostVideoFile',
    type: SearchFilterType.Switch,
    param: 'has_lost_video_file',
    title: 'show.lostVideoFileFilter',
    label: 'show.onlyWithLostVideoFile',
    api: { has_lost_video_file: 'true' },
  },
];
