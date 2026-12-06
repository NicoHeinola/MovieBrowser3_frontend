import type { PirateBaySearchFilters } from './PirateBaySearchFilters';
import type { ChipsFilterValue } from '@/interfaces/common/search/ChipsFilterValue';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';

import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import { PirateBayKind } from '@/enums/torrent/PirateBayKind';
import { getAnyOfValues } from '@/utils/common/filter/getAnyOfValues';
import { usePirateBayKindOptions } from './usePirateBayKindOptions';

/** The filters of the Pirate Bay search, in drawer and URL order. */
export const pirateBaySearchFilterDefinitions: SearchFilterDefinition<keyof PirateBaySearchFilters>[] = [
  {
    key: 'kind',
    type: SearchFilterType.Chips,
    param: 'kind',
    title: 'torrents.piratebay.filters.kind',
    hint: { keypath: 'torrents.filters.anyOfHint', include: 'include', exclude: 'exclude' },
    // The API takes a list of allowed kinds, so excluding one allows every other kind
    api: (chips: ChipsFilterValue): Record<string, string[]> => {
      const kinds = getAnyOfValues(chips, Object.values(PirateBayKind));
      return kinds.length > 0 ? { kinds } : {};
    },
    useOptions: usePirateBayKindOptions,
  },
  {
    key: 'trustedOnly',
    type: SearchFilterType.Switch,
    param: 'trusted',
    title: 'torrents.piratebay.filters.uploader',
    label: 'torrents.piratebay.filters.trustedOnly',
    api: { trusted: 'true' },
  },
];
