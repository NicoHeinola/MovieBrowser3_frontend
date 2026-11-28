import type { Episode } from './Episode';
import type { ShowEntryLink } from './ShowEntryLink';
import type { ShowEntryWatchStatus } from './ShowEntryWatchStatus';
import type { ShowEntryType } from '@/enums/show/ShowEntryType';

export interface ShowEntry {
  id: number;
  show_id: number;
  type: ShowEntryType;
  name: string;
  sort_order: number;
  /** Outside pages about this entry, such as its MyAnimeList page, in the order they show. */
  links?: ShowEntryLink[];
  episodes?: Episode[];
  watch_status?: ShowEntryWatchStatus | null;
}
