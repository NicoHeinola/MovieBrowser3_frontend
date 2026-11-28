import type { Tag } from './Tag';

/** A link from an entry to an outside page, such as its MyAnimeList page or a trailer. */
export interface ShowEntryLink {
  id: number;
  url: string;
  /** The ids of `tags`, which the entry's save sends back. */
  tag_ids: number[];
  /** What the link is, such as "Trailer": exactly one tag. */
  tags?: Tag[];
}
