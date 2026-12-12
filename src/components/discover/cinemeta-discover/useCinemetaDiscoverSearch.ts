import type { CinemetaDiscoverSearchFilters } from './filters/CinemetaDiscoverSearchFilters';
import type { CinemetaType } from '@/enums/discover/CinemetaType';
import type { CinemetaMeta } from '@/interfaces/api/models/CinemetaMeta';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';
import type { SortOption } from '@/interfaces/common/search/SortOption';
import { computed, watch } from 'vue';

import { useDiscoverSearch } from '@/composables/discover/useDiscoverSearch';
import { CinemetaDiscoverQueryKey } from '@/enums/discover/cinemetaDiscoverQueryKey';
import { cinemetaMetaService } from '@/services/discover/cinemetaMetaService';
import { CinemetaCatalog } from './CinemetaCatalog';
import { CINEMETA_CATALOG_ROWS } from './cinemetaCatalogRows';
import { cinemetaSortOptions } from './cinemetaSortOptions';
import { CINEMETA_ALL_GENRES } from './filters/cinemetaAllGenres';
import { getCinemetaSearchFilterDefinitions } from './filters/getCinemetaSearchFilterDefinitions';
import { getCinemetaCatalog } from './getCinemetaCatalog';
import { getCinemetaDiscoverShow } from './getCinemetaDiscoverShow';
import { getCinemetaMetaQuery } from './getCinemetaMetaQuery';

/** How many titles a page of a Cinemeta catalog holds. A search holds 20 at most. */
const CINEMETA_PAGE_SIZE = 50;

/**
 * The Series or Movies tab's search of Cinemeta, kept in the URL query: its rows, or a grid of the titles that match.
 * Cinemeta can't do everything at once, so the controls follow it. A search has no sort menu, because only the top
 * catalog can search. The year catalog has no genre filter, because Cinemeta takes the year in place of a genre.
 *
 * @param type - Whether the tab lists series or movies.
 * @returns The search state, the grid's and the rows' titles, the switches between them, and the sorts and filters
 * the search can take now.
 */
export const useCinemetaDiscoverSearch = (type: CinemetaType) => {
  const allDefinitions = getCinemetaSearchFilterDefinitions(type);

  const search = useDiscoverSearch<CinemetaMeta, CinemetaDiscoverSearchFilters>({
    rowsQueryKey: [CinemetaDiscoverQueryKey.CinemetaDiscoverRows, type],
    gridQueryKey: [CinemetaDiscoverQueryKey.CinemetaDiscoverGrid, type],
    list: async (query) => await cinemetaMetaService.list(getCinemetaMetaQuery(query, type)),
    getDiscoverShow: getCinemetaDiscoverShow,
    definitions: allDefinitions,
    sortValues: cinemetaSortOptions.map((option) => option.value),
    rows: CINEMETA_CATALOG_ROWS,
    pageSize: CINEMETA_PAGE_SIZE,
  });

  const catalog = computed<string>(() => getCinemetaCatalog(search.searchTerm.value, search.sort.value));

  // A genre picked before the year catalog would stay in the URL and the badge, but filter nothing
  watch(
    catalog,
    (currentCatalog) => {
      if (currentCatalog === CinemetaCatalog.Year && search.filters.value.genre !== CINEMETA_ALL_GENRES) {
        search.filters.value = { ...search.filters.value, genre: CINEMETA_ALL_GENRES };
      }
    },
    { immediate: true },
  );

  return {
    ...search,
    sortOptions: computed<SortOption[] | undefined>(() =>
      search.searchTerm.value === '' ? cinemetaSortOptions : undefined,
    ),
    filterDefinitions: computed<SearchFilterDefinition<keyof CinemetaDiscoverSearchFilters>[]>(() =>
      catalog.value === CinemetaCatalog.Year ? [] : allDefinitions,
    ),
  };
};
