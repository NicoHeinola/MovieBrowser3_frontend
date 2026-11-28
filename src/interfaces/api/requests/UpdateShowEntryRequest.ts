import type { ShowEntryLinkRequest } from './ShowEntryLinkRequest';
import type { ShowEntryType } from '@/enums/show/ShowEntryType';

export interface UpdateShowEntryRequest {
  type: ShowEntryType;
  name: string;
  sort_order: number;
  /** Replaces all of the entry's links. Left out keeps them. */
  links?: ShowEntryLinkRequest[];
}
