import type { ChipsFilterValue } from '@/interfaces/common/search/ChipsFilterValue';

/** Filters the Pirate Bay search applies on top of the search term. */
export interface PirateBaySearchFilters {
  /** `PirateBayKind` values; excluding one allows every other kind. */
  kind: ChipsFilterValue;
  /** Only uploads of uploaders the site vouches for. */
  trustedOnly: boolean;
}
