import type { AniListDiscoverSearchFilters } from './AniListDiscoverSearchFilters';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';

import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import { AniListSeasonFilter } from './AniListSeasonFilter';
import { getAniListSeasonParams } from './getAniListSeasonParams';
import { useAniListGenreOptions } from './useAniListGenreOptions';
import { useAniListSeasonOptions } from './useAniListSeasonOptions';

/** The filters of the Anime tab's search, in drawer and URL order. */
export const aniListDiscoverSearchFilterDefinitions: SearchFilterDefinition<keyof AniListDiscoverSearchFilters>[] = [
  {
    key: 'genres',
    type: SearchFilterType.Chips,
    param: 'genre',
    title: 'discover.filters.genre',
    hint: { keypath: 'discover.filters.genreHint', include: 'include', exclude: 'exclude' },
    api: { include: 'genres', exclude: 'exclude_genres' },
    useOptions: useAniListGenreOptions,
  },
  {
    key: 'season',
    type: SearchFilterType.Choice,
    param: 'season',
    title: 'discover.filters.season',
    api: getAniListSeasonParams,
    emptyValue: AniListSeasonFilter.Any,
    useOptions: useAniListSeasonOptions,
    list: { placeholder: 'discover.filters.anySeason' },
  },
  {
    key: 'startYear',
    type: SearchFilterType.Range,
    param: 'year',
    title: 'discover.filters.startYear',
    api: { min: 'min_start_year', max: 'max_start_year' },
    minLabel: 'discover.filters.fromYear',
    maxLabel: 'discover.filters.toYear',
  },
];
