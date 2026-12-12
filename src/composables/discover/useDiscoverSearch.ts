import type { ApiQueryParams } from '@/interfaces/api/requests/ApiQueryParams';
import type { UncountedPaginatedResponse } from '@/interfaces/api/responses/UncountedPaginatedResponse';
import type { PaginatedSearchState } from '@/interfaces/common/search/PaginatedSearchState';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';
import type { SearchFilterValue } from '@/interfaces/common/search/SearchFilterValue';
import type { DiscoverRow } from '@/interfaces/discover/DiscoverRow';
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { usePaginatedSearch } from '@/composables/common/search/usePaginatedSearch';
import { PAGE_CONTAINER_PADDING } from '@/data/common/layout/pageContainerPadding';
import { createSearchFilters } from '@/utils/common/filter/createSearchFilters';
import { getMediaGridLayout } from '@/utils/common/media-grid/getMediaGridLayout';
import { getMediaGridStyle } from '@/utils/common/media-grid/getMediaGridStyle';
import { getPaginatedSearchQuery } from '@/utils/common/search/getPaginatedSearchQuery';

/** The URL query param that opens the grid without a search, for a row that searches the defaults. */
const GRID_VIEW_PARAM = 'view';

/** What a discover tab needs to know about its source. */
export interface DiscoverSearchOptions<TItem, TFilters> {
  /** Query key of the rows. A source adds the parts that tell its tabs apart, such as the type. */
  rowsQueryKey: readonly [string, ...unknown[]];
  /** Query key of the grid. */
  gridQueryKey: readonly [string, ...unknown[]];
  /** Fetches one page of the source's titles. */
  list: (query: ApiQueryParams) => Promise<UncountedPaginatedResponse<TItem>>;
  /** Puts one of the source's titles in the discover page's shape. */
  getDiscoverShow: (item: TItem) => DiscoverShow;
  definitions: SearchFilterDefinition<keyof TFilters & string>[];
  /** The backend sorts the URL may pick from. The first one is the default. */
  sortValues: string[];
  rows: DiscoverRow<TFilters>[];
  /** How many titles a page of the source holds, for the skeleton. The source sets it. */
  pageSize: number;
}

/**
 * The search of a discover tab, kept in the URL query. Without a search, filter, sort or page in the URL, the tab
 * shows its rows. With one, or after "See all" on a row, it shows a grid with pages. Only the shown one asks the
 * backend: AniList allows about 30 requests a minute.
 *
 * @param options - The source's query keys, list call, filters, sorts and rows.
 * @returns The search input, filter, sort and page refs, the grid's and the rows' titles, and the switches between
 * them.
 */
export const useDiscoverSearch = <TItem, TFilters extends Record<keyof TFilters, SearchFilterValue>>(
  options: DiscoverSearchOptions<TItem, TFilters>,
) => {
  const route = useRoute();
  const router = useRouter();

  const { routeQuery, ...filterOptions } = createSearchFilters<TFilters>(options.definitions, 'search');
  const searchRouteQuery = { ...routeQuery, sortValues: options.sortValues };
  const defaultSort = options.sortValues[0] ?? '';
  const searchParams = ['q', 'sort', 'page', GRID_VIEW_PARAM, ...routeQuery.params];

  const isGridShown = computed<boolean>(() => searchParams.some((param) => param in route.query));

  const { items, ...search } = usePaginatedSearch<TItem, TFilters>({
    queryKey: options.gridQueryKey,
    list: options.list,
    ...filterOptions,
    defaultSort,
    pageSize: options.pageSize,
    routeQuery: searchRouteQuery,
    enabled: isGridShown,
  });

  /**
   * The search state that a row presets.
   * @param row - The row.
   * @returns The first page of the row's sort and filters, without a search.
   */
  const getRowState = (row: DiscoverRow<TFilters>): PaginatedSearchState<TFilters> => ({
    search: '',
    filters: { ...filterOptions.createEmptyFilters(), ...row.filters },
    sort: row.sort,
    page: 1,
  });

  // One query for every row, as the home page loads its rows: when the source is down, that is one error, not one per
  // row
  const rowsQuery = useAPIQuery<DiscoverShow[][]>({
    queryKey: options.rowsQueryKey,
    queryFn: async () =>
      await Promise.all(
        options.rows.map(async (row) => {
          const { filters, sort } = getRowState(row);
          const response = await options.list({
            filter: filterOptions.getFilterParams('', filters),
            sort,
            page: { number: 1 },
          });

          return response.data.map((item) => options.getDiscoverShow(item));
        }),
      ),
    enabled: computed<boolean>(() => !isGridShown.value),
  });

  /**
   * Opens a row as a grid with pages. It is a new history entry, so Back shows the rows again.
   * @param row - The row.
   * @returns void
   */
  const openRowGrid = (row: DiscoverRow<TFilters>): void => {
    const rowQuery = getPaginatedSearchQuery(getRowState(row), searchRouteQuery, defaultSort);

    void router.push({ query: { [GRID_VIEW_PARAM]: 'grid', ...rowQuery } });
  };

  /**
   * Shows the rows again, which drops the search, filters, sort and page.
   * @returns void
   */
  const openRows = (): void => {
    void router.push({ query: {} });
  };

  // Read once: the grid only has to fit the screen the page opens on, as the search page's grid does
  const { width } = getMediaGridLayout(window.innerWidth - 2 * PAGE_CONTAINER_PADDING.pixels, 0);

  return {
    ...search,
    shows: computed<DiscoverShow[]>(() => items.value.map((item) => options.getDiscoverShow(item))),
    pageSize: options.pageSize,
    gridStyle: getMediaGridStyle(width),
    isGridShown,
    openRowGrid,
    openRows,
    rows: options.rows,
    rowShows: computed<DiscoverShow[][]>(() => rowsQuery.data.value ?? []),
    isRowsLoading: rowsQuery.isLoading,
  };
};
