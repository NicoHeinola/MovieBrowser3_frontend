import type { OutsideTorrentSite } from '../OutsideTorrentSite';

import { getOutsideTorrentSiteMirrors } from '../getOutsideTorrentSiteMirrors';
import { getX1337SearchUrl } from './getX1337SearchUrl';
import { x1337Categories } from './x1337Categories';
import { x1337SortOptions } from './x1337SortOptions';

/** 1337x, for movies and TV. Its mirrors come from `VITE_1337X_MIRRORS`. The search starts on every category. */
export const x1337Site: OutsideTorrentSite = {
  title: '1337x',
  storageKey: 'x1337Search',
  mirrors: getOutsideTorrentSiteMirrors('VITE_1337X_MIRRORS'),
  sortOptions: x1337SortOptions,
  filters: [
    {
      key: 'category',
      titleKey: 'torrents.outside.category',
      options: x1337Categories,
      emptyValue: 'all',
      defaultValue: 'all',
    },
  ],
  getSearchUrl: getX1337SearchUrl,
};
