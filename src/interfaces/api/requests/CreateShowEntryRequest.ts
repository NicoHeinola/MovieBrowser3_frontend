import type { ShowEntryLinkRequest } from './ShowEntryLinkRequest';
import type { ShowEntryType } from '@/enums/show/ShowEntryType';

export interface CreateShowEntryRequest {
  type: ShowEntryType;
  name: string;
  sort_order: number;
  /** The entry's links, in the order they show. */
  links?: ShowEntryLinkRequest[];
}
