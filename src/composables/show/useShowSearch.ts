import type { ShowQueryKey } from '@/enums/show/showQueryKey';
import type { Show } from '@/interfaces/api/models/Show';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';
import type { SearchFilterValue } from '@/interfaces/common/search/SearchFilterValue';
import type { ShowSearchFilters } from '@/interfaces/show/ShowSearchFilters';

import { usePaginatedSearch } from '@/composables/common/search/usePaginatedSearch';
import { PAGE_CONTAINER_PADDING } from '@/data/common/layout/pageContainerPadding';
import { TOP_NAVIGATION_HEIGHT } from '@/data/common/layout/topNavigationHeight';
import { showSearchFilterDefinitions } from '@/data/show/showSearchFilterDefinitions';
import { showSortOptions } from '@/data/show/showSortOptions';
import { showService } from '@/services/show/showService';
import { createSearchFilters } from '@/utils/common/filter/createSearchFilters';
import { getShowGridLayout } from '@/utils/show/show-grid/getShowGridLayout';

/**
 * Height of the search toolbar, the result count and the row gaps below each, in pixels. These follow the
 * text field and the font, which have no shared constant, so they are measured.
 */
const SEARCH_HEADER_HEIGHT = 113;

/**
 * Debounced, paginated show search shared by the search page and the admin shows page, kept in the URL query.
 *
 * @param queryKey Query key of the calling page, so each page keeps its own cache entry.
 * @param defaultFilters Filters applied until the user changes them. They count as active filters, and clearing the
 * filters removes them too.
 * @param definitions The filters to offer, the show search's by default.
 * @returns The search input, filter, sort and page refs, the query, the shows, the page size, and the style
 * that sizes their grid.
 */
export const useShowSearch = <
  TFilters extends Record<keyof TFilters, SearchFilterValue> & ShowSearchFilters = ShowSearchFilters,
>(
  queryKey: ShowQueryKey,
  defaultFilters: Partial<TFilters> = {},
  definitions = showSearchFilterDefinitions as SearchFilterDefinition<keyof TFilters & string>[],
) => {
  const { routeQuery, ...filterOptions } = createSearchFilters<TFilters>(definitions, 'search', defaultFilters);

  // Read once: the page size only has to fit the screen the page opens on. The window width is the one a scrollbar
  // does not change, so the grid does not depend on whether the results overflow the page.
  const gridAvailableWidth = window.innerWidth - 2 * PAGE_CONTAINER_PADDING.pixels;
  // The floating pagination is left out: it only covers the bottom of the page, and the page can scroll past it.
  const gridTopOffset = TOP_NAVIGATION_HEIGHT + PAGE_CONTAINER_PADDING.pixels + SEARCH_HEADER_HEIGHT;
  const gridAvailableHeight = window.innerHeight - gridTopOffset;
  const { pageSize, width } = getShowGridLayout(gridAvailableWidth, gridAvailableHeight);

  const { items, ...search } = usePaginatedSearch<Show, TFilters>({
    queryKey,
    list: showService.list,
    ...filterOptions,
    defaultSort: showSortOptions[0].value,
    pageSize,
    routeQuery: {
      ...routeQuery,
      sortValues: showSortOptions.map((option) => option.value),
    },
  });

  return {
    ...search,
    shows: items,
    pageSize,
    gridStyle: {
      width: `${width}px`,
      // Room for a scrollbar, which must not wrap the grid, while a window made smaller still wraps the cards.
      maxWidth: 'calc(100% + 32px)',
    },
  };
};
