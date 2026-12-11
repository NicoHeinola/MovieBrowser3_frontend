import type { AniListSeasonFilter } from './AniListSeasonFilter';
import type { ChipsFilterValue } from '@/interfaces/common/search/ChipsFilterValue';
import type { RangeFilterValue } from '@/interfaces/common/search/RangeFilterValue';

/** The filters of the Anime tab's search. */
export interface AniListDiscoverSearchFilters {
  /** Genres the anime must all have, and genres it must have none of. */
  genres: ChipsFilterValue;
  season: AniListSeasonFilter;
  /** The years the anime started in. */
  startYear: RangeFilterValue;
}
