import type { NyaaSearchFilters } from './NyaaSearchFilters';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';

import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import { useNyaaCategoryOptions } from './useNyaaCategoryOptions';
import { useNyaaTrustOptions } from './useNyaaTrustOptions';

/** The nyaa search's filters. Their `api` params are nyaa's own query params, and clearing picks "everything". */
export const nyaaSearchFilterDefinitions: SearchFilterDefinition<keyof NyaaSearchFilters>[] = [
  {
    key: 'category',
    type: SearchFilterType.Choice,
    param: 'category',
    title: 'torrents.nyaa.category',
    api: 'c',
    emptyValue: '0_0',
    useOptions: useNyaaCategoryOptions,
  },
  {
    key: 'trust',
    type: SearchFilterType.Choice,
    param: 'trust',
    title: 'torrents.nyaa.filter',
    api: 'f',
    emptyValue: '0',
    useOptions: useNyaaTrustOptions,
  },
];
