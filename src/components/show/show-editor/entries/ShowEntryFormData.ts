import type { EpisodeFormData } from './EpisodeFormData';
import type { ShowEntryLinkFormData } from './ShowEntryLinkFormData';
import type { ShowEntryType } from '@/enums/show/ShowEntryType';

export interface ShowEntryFormData {
  id?: number;
  type: ShowEntryType;
  name: string;
  sort_order: number;
  /** Outside pages about this entry, such as its MyAnimeList page, in the order they show. */
  links?: ShowEntryLinkFormData[];
  episodes?: EpisodeFormData[];
}
