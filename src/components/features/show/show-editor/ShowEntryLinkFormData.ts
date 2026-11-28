import type { Tag } from '@/interfaces/api/models/Tag';

/** A link of an entry in the show editor. */
export interface ShowEntryLinkFormData {
  /** The backend id, or 0 for a link not saved yet. */
  id: number;
  url: string;
  /** The ids of `tags`, which the backend reads. The show's save sets them from `tags`. */
  tag_ids: number[];
  /** What the link is, such as "Trailer": exactly one tag, which a new link guesses from its site. */
  tags?: Tag[];
}
