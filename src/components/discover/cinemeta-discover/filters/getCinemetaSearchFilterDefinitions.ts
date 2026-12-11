import type { CinemetaDiscoverSearchFilters } from './CinemetaDiscoverSearchFilters';
import type { CinemetaType } from '@/enums/discover/CinemetaType';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';

import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import { CINEMETA_ALL_GENRES } from './cinemetaAllGenres';
import { useCinemetaGenreOptions } from './useCinemetaGenreOptions';

/**
 * The filters of the Series or Movies tab's search, in drawer and URL order.
 * @param type - Whether the tab lists series or movies, which have different genres.
 * @returns The filter definitions.
 */
export const getCinemetaSearchFilterDefinitions = (
  type: CinemetaType,
): SearchFilterDefinition<keyof CinemetaDiscoverSearchFilters>[] => [
  {
    key: 'genre',
    type: SearchFilterType.Choice,
    param: 'genre',
    title: 'discover.filters.genre',
    api: 'genre',
    emptyValue: CINEMETA_ALL_GENRES,
    useOptions: () => useCinemetaGenreOptions(type),
  },
];
