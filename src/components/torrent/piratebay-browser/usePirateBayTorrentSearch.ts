import type { PirateBaySearchFilters } from './filters/PirateBaySearchFilters';
import type { PirateBayTorrent } from '@/interfaces/api/models/PirateBayTorrent';

import { usePaginatedSearch } from '@/composables/common/search/usePaginatedSearch';
import { pirateBayTorrentService } from '@/services/torrent/pirateBayTorrentService';
import { createSearchFilters } from '@/utils/common/filter/createSearchFilters';
import { pirateBaySearchFilterDefinitions } from './filters/pirateBaySearchFilterDefinitions';
import { PIRATEBAY_MAX_RESULTS } from './pirateBayMaxResults';
import { PirateBayQueryKey } from './pirateBayQueryKey';
import { pirateBaySortValues } from './pirateBaySortValues';

/**
 * Debounced Pirate Bay search for the admin torrents page, with its filters, kept in the URL query. The site sends one
 * list of at most 100 results, so there is only one page.
 *
 * @returns The search input, filter and sort refs, the query and the torrents.
 */
export const usePirateBayTorrentSearch = () => {
  const { routeQuery, ...filterOptions } = createSearchFilters<PirateBaySearchFilters>(
    pirateBaySearchFilterDefinitions,
    'search',
  );

  const { items, ...search } = usePaginatedSearch<PirateBayTorrent, PirateBaySearchFilters>({
    queryKey: PirateBayQueryKey.AdminTorrents,
    list: pirateBayTorrentService.list,
    ...filterOptions,
    // The best-seeded torrents download fastest
    defaultSort: '-seeders',
    // The site sets the list's size; this only keys the request
    pageSize: PIRATEBAY_MAX_RESULTS,
    maxPage: 1,
    routeQuery: {
      ...routeQuery,
      sortValues: pirateBaySortValues,
    },
  });

  return {
    ...search,
    torrents: items,
  };
};
