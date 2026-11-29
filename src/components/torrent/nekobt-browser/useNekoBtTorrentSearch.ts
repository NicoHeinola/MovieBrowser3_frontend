import type { NekoBtSearchFilters } from './filters/NekoBtSearchFilters';
import type { NekoBtTorrent } from '@/interfaces/api/models/NekoBtTorrent';

import { usePaginatedSearch } from '@/composables/common/search/usePaginatedSearch';
import { nekoBtTorrentService } from '@/services/torrent/nekoBtTorrentService';
import { createSearchFilters } from '@/utils/common/filter/createSearchFilters';
import { NekoBtAudioLanguage } from './filters/NekoBtAudioLanguage';
import { nekoBtSearchFilterDefinitions } from './filters/nekoBtSearchFilterDefinitions';
import { NEKOBT_MAX_PAGE } from './nekoBtMaxPage';
import { NekoBtQueryKey } from './nekoBtQueryKey';
import { nekoBtSortValues } from './nekoBtSortValues';

/**
 * Debounced, paginated nekoBT search for the admin torrents page, with its filters, kept in the URL query. It starts
 * on Japanese audio with hardsubs and machine translations hidden.
 *
 * @returns The search input, filter, sort and page refs, the query and the torrents.
 */
export const useNekoBtTorrentSearch = () => {
  const { routeQuery, ...filterOptions } = createSearchFilters<NekoBtSearchFilters>(
    nekoBtSearchFilterDefinitions,
    'search',
    // Japanese audio with proper subs is what the library wants
    { audioLanguage: NekoBtAudioLanguage.Japanese, hideHardsubs: true, hideMachineTranslations: true },
  );

  const { items, ...search } = usePaginatedSearch<NekoBtTorrent, NekoBtSearchFilters>({
    queryKey: NekoBtQueryKey.AdminTorrents,
    list: nekoBtTorrentService.list,
    ...filterOptions,
    // Biggest first finds whole seasons fastest
    defaultSort: '-size',
    // The site sets the page size; this only keys the request
    pageSize: 50,
    maxPage: NEKOBT_MAX_PAGE,
    routeQuery: {
      ...routeQuery,
      sortValues: nekoBtSortValues,
    },
  });

  return {
    ...search,
    torrents: items,
  };
};
