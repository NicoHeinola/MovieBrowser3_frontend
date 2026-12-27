import type { ApiQueryParams } from '@/interfaces/api/requests/ApiQueryParams';
import type { ListResponse } from '@/interfaces/api/responses/ListResponse';
import type { PaginatedResponse } from '@/interfaces/api/responses/PaginatedResponse';
import type { UncountedPaginatedResponse } from '@/interfaces/api/responses/UncountedPaginatedResponse';
import type { PaginatedSearchRouteQuery } from '@/interfaces/common/search/PaginatedSearchRouteQuery';
import type { PaginatedSearchState } from '@/interfaces/common/search/PaginatedSearchState';
import type { Ref } from 'vue';
import { watchDebounced } from '@vueuse/core';
import { computed, ref, watch } from 'vue';

import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { usePaginatedSearchRouteSync } from './usePaginatedSearchRouteSync';

/** What a paginated search needs to know about its domain. */
export interface PaginatedSearchOptions<TItem, TFilters> {
  /**
   * Query key of the calling page, so each page keeps its own cache entry. A list adds the parts that tell its searches
   * apart, such as `[TagQueryKey.AdminTags, TagType.Website]`.
   */
  queryKey: string | readonly [string, ...unknown[]];
  /**
   * Fetches one page of results, with a total count or, for a backend that doesn't count, only a next link. A backend
   * without pages sends the whole list as the only page.
   */
  list: (query: ApiQueryParams) => Promise<SearchResponse<TItem>>;
  /** Creates a filter set that filters nothing. */
  createEmptyFilters: () => TFilters;
  /** Builds the backend `filter` params from the trimmed search term and the filters. */
  getFilterParams: (searchTerm: string, filters: TFilters) => Record<string, string | string[]> | undefined;
  /** Counts the active filters, for the filter button badge. */
  countActiveFilters: (filters: TFilters) => number;
  /** Backend sort value to start with, such as `-created_at`. */
  defaultSort: string;
  pageSize: number;
  /** The deepest page the backend serves, for a backend that limits it; a URL asking for more gets this one. */
  maxPage?: number;
  /** Keeps the search in the URL query when set. Only one search per page may use it. */
  routeQuery?: PaginatedSearchRouteQuery<TFilters>;
  /** Whether to ask the backend, for a page that shows the results only sometimes. Leave it out to always ask. */
  enabled?: Ref<boolean>;
}

/** What one search sends: a counted page, an uncounted page, or the whole list. */
type SearchResponse<TItem> = PaginatedResponse<TItem> | UncountedPaginatedResponse<TItem> | ListResponse<TItem>;

/**
 * Tells a page with a total count from one that only links to the next page.
 * @param response - One page of results.
 * @returns Whether the page carries `last_page` and `total`.
 */
const isCountedPage = <TItem>(response: SearchResponse<TItem>): response is PaginatedResponse<TItem> =>
  'meta' in response && 'total' in response.meta;

/**
 * Debounced, paginated backend search with filters and sorting, shared by the searchable list pages. Changing the
 * search, filters or sort goes back to the first page, and a page past the last one steps back to the last. With
 * `routeQuery` set, the search is kept in the URL query (see `usePaginatedSearchRouteSync`). A backend that doesn't
 * count has its highest known page remembered until the search, filters or sort change.
 *
 * @param options - The domain's query key, list call, filters and paging.
 * @returns The search input, filter, sort and page refs, the query, and the derived results.
 */
export const usePaginatedSearch = <TItem, TFilters>(options: PaginatedSearchOptions<TItem, TFilters>) => {
  const searchInput = ref<string>('');
  const searchTerm = ref<string>('');
  const filters = ref<TFilters>(options.createEmptyFilters()) as Ref<TFilters>;
  const sort = ref<string>(options.defaultSort);
  const page = ref<number>(1);
  const isSearchPending = ref<boolean>(false);

  /**
   * Serializes the filters and sort the current page belongs to.
   * @returns The page scope key.
   */
  const getPageScope = (): string => JSON.stringify([filters.value, sort.value]);

  /** Filters and sort of the current page; changing them goes back to the first page. */
  let pageScope = getPageScope();

  /** The committed search state, without a search term that is still being typed. */
  const state = computed<PaginatedSearchState<TFilters>>(() => ({
    search: searchTerm.value,
    filters: filters.value,
    sort: sort.value,
    page: page.value,
  }));

  /**
   * Replaces the whole search state, keeping its page instead of going back to the first one.
   * @param nextState - The new search state.
   * @returns void
   */
  const setState = (nextState: PaginatedSearchState<TFilters>): void => {
    searchInput.value = nextState.search;
    searchTerm.value = nextState.search;
    filters.value = nextState.filters;
    sort.value = nextState.sort;
    page.value = Math.min(nextState.page, options.maxPage ?? Infinity);
    pageScope = getPageScope();
  };

  if (options.routeQuery) {
    usePaginatedSearchRouteSync(state, setState, options.routeQuery, options.defaultSort);
  }

  const query = useAPIQuery<SearchResponse<TItem>>({
    queryKey: [...[options.queryKey].flat(), searchTerm, filters, sort, page],
    queryFn: async () => {
      return await options.list({
        filter: options.getFilterParams(searchTerm.value, filters.value),
        sort: sort.value,
        page: { number: page.value, size: options.pageSize },
      });
    },
    placeholderData: (previousData) => previousData,
    enabled: options.enabled ?? true,
  });

  const items = computed<TItem[]>(() => query.data.value?.data ?? []);

  /** The highest page known to exist, for a backend that doesn't count. */
  const highestKnownPage = ref<number>(1);
  /** Whether pages past `totalPages` may exist, which only a backend that doesn't count leaves open. */
  const mayHaveMorePages = ref<boolean>(false);
  /** The search, filters and sort that the highest known page belongs to. */
  let knownPagesScope = '';

  const totalPages = computed<number>(() => {
    const response = query.data.value;
    // A whole list is the only page
    if (!response || !('meta' in response)) {
      return 1;
    }

    return isCountedPage(response) ? response.meta.last_page : highestKnownPage.value;
  });
  /** All results over every page: a whole list counts itself, and a backend that doesn't count gives 0. */
  const totalResults = computed<number>(() => {
    const response = query.data.value;
    if (!response) {
      return 0;
    }

    if (!('meta' in response)) {
      return response.data.length;
    }

    return isCountedPage(response) ? response.meta.total : 0;
  });
  const isLoading = computed<boolean>(() => isSearchPending.value || query.isFetching.value);
  const activeFilterCount = computed<number>(() => options.countActiveFilters(filters.value));

  /**
   * Resets every filter while keeping the search term.
   * @returns void
   */
  const clearFilters = (): void => {
    filters.value = options.createEmptyFilters();
  };

  watch(searchInput, (value) => {
    isSearchPending.value = (value ?? '').trim() !== searchTerm.value;
  });

  watchDebounced(
    searchInput,
    (value) => {
      const term = (value ?? '').trim();
      isSearchPending.value = false;

      // A state restored from the URL already set the term and its page.
      if (term === searchTerm.value) {
        return;
      }

      searchTerm.value = term;
      page.value = 1;
    },
    {
      debounce: 300,
    },
  );

  // Runs only when a page has loaded: until then the data stays the previous page's
  watch(
    query.data,
    (response) => {
      if (!response || !('meta' in response) || isCountedPage(response)) {
        return;
      }

      const scope = JSON.stringify([searchTerm.value, filters.value, sort.value]);
      const isNewSearch = scope !== knownPagesScope;
      const hasNextPage = response.links.next !== null;
      const lastPage = response.meta.current_page + (hasNextPage ? 1 : 0);
      knownPagesScope = scope;

      // An earlier page's next link says nothing new about the pages after it
      if (isNewSearch || !hasNextPage || lastPage > highestKnownPage.value) {
        highestKnownPage.value = lastPage;
        mayHaveMorePages.value = hasNextPage;
      }
    },
    { immediate: true },
  );

  watch(totalPages, (lastPage) => {
    // Step back when removing the last item of the last page leaves it past the end.
    if (page.value > lastPage) {
      page.value = lastPage;
    }
  });

  watch(
    [filters, sort],
    () => {
      const scope = getPageScope();
      if (scope === pageScope) {
        return;
      }

      pageScope = scope;
      page.value = 1;
    },
    { deep: true },
  );

  return {
    searchInput,
    /** The trimmed search term the results belong to, which follows `searchInput` after the debounce. */
    searchTerm,
    filters,
    activeFilterCount,
    clearFilters,
    sort,
    page,
    query,
    items,
    totalPages,
    mayHaveMorePages,
    totalResults,
    isLoading,
  };
};
