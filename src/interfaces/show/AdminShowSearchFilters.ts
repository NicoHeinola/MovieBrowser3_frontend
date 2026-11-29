import type { ShowSearchFilters } from './ShowSearchFilters';
import type { ChipsFilterValue } from '@/interfaces/common/search/ChipsFilterValue';

/**
 * Filters of the admin shows page: the show search's, plus the entry link tags and the ones that find episodes without
 * a video file.
 */
export interface AdminShowSearchFilters extends ShowSearchFilters {
  /** Link tag ids a show must all have on its entries' links, and ones no link may have. */
  linkTag: ChipsFilterValue;
  /** Whether to keep only shows with an episode that has no playable video file, lost from disk or never uploaded. */
  hasMissingVideoFile: boolean;
  /** Whether to keep only shows with an episode whose uploaded video file has gone missing from disk. */
  hasLostVideoFile: boolean;
}
