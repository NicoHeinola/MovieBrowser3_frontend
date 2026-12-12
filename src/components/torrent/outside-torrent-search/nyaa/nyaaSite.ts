import type { OutsideTorrentSite } from '../OutsideTorrentSite';

import { getOutsideTorrentSiteMirrors } from '../getOutsideTorrentSiteMirrors';
import { getNyaaSearchUrl } from './getNyaaSearchUrl';
import { nyaaCategories } from './nyaaCategories';
import { nyaaSortOptions } from './nyaaSortOptions';
import { nyaaTrustFilters } from './nyaaTrustFilters';

/**
 * nyaa, for anime. Its mirrors come from `VITE_NYAA_MIRRORS`. The search starts on English-translated anime, and the
 * settings keep the `nyaaSearch` key they had before other sites shared this search.
 */
export const nyaaSite: OutsideTorrentSite = {
  title: 'nyaa',
  storageKey: 'nyaaSearch',
  mirrors: getOutsideTorrentSiteMirrors('VITE_NYAA_MIRRORS'),
  sortOptions: nyaaSortOptions,
  filters: [
    {
      key: 'category',
      titleKey: 'torrents.outside.category',
      options: nyaaCategories,
      emptyValue: '0_0',
      defaultValue: '1_2',
    },
    {
      key: 'trust',
      titleKey: 'torrents.nyaa.filter',
      options: nyaaTrustFilters,
      emptyValue: '0',
      defaultValue: '0',
    },
  ],
  getSearchUrl: getNyaaSearchUrl,
};
