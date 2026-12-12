import type { AniListDiscoverSearchFilters } from './filters/AniListDiscoverSearchFilters';
import type { AniListAnime } from '@/interfaces/api/models/AniListAnime';

import { useDiscoverSearch } from '@/composables/discover/useDiscoverSearch';
import { AniListDiscoverQueryKey } from '@/enums/discover/aniListDiscoverQueryKey';
import { aniListAnimeService } from '@/services/discover/aniListAnimeService';
import { ANILIST_DISCOVER_ROWS } from './aniListDiscoverRows';
import { aniListSortOptions } from './aniListSortOptions';
import { aniListDiscoverSearchFilterDefinitions } from './filters/aniListDiscoverSearchFilterDefinitions';
import { getAniListDiscoverShow } from './getAniListDiscoverShow';

/** How many anime a page of the backend's `anilist-anime` endpoint holds. */
const ANILIST_PAGE_SIZE = 25;

/**
 * The Anime tab's search of AniList, kept in the URL query: its rows, or a grid of the anime that match.
 * @returns The search state, the grid's and the rows' anime, and the switches between them.
 */
export const useAniListDiscoverSearch = () =>
  useDiscoverSearch<AniListAnime, AniListDiscoverSearchFilters>({
    rowsQueryKey: [AniListDiscoverQueryKey.AniListDiscoverRows],
    gridQueryKey: [AniListDiscoverQueryKey.AniListDiscoverGrid],
    list: aniListAnimeService.list,
    getDiscoverShow: getAniListDiscoverShow,
    definitions: aniListDiscoverSearchFilterDefinitions,
    sortValues: aniListSortOptions.map((option) => option.value),
    rows: ANILIST_DISCOVER_ROWS,
    pageSize: ANILIST_PAGE_SIZE,
  });
