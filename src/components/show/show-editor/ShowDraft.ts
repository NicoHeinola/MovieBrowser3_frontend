import type { Show } from '@/interfaces/api/models/Show';
import type { ShowEntry } from '@/interfaces/api/models/ShowEntry';
import type { ShowEntryLink } from '@/interfaces/api/models/ShowEntryLink';
import type { Tag } from '@/interfaces/api/models/Tag';

/** A link of an entry in the show editor. Its tag list is always there, so the tag field binds it directly. */
export interface ShowEntryLinkDraft extends ShowEntryLink {
  tags: Tag[];
}

/** An entry in the show editor, whose links are drafts. */
export interface ShowEntryDraft extends Omit<ShowEntry, 'links'> {
  links?: ShowEntryLinkDraft[];
}

/**
 * A show in the show editor. The API leaves out the tag lists when it doesn't load them, but the editor always has
 * them, on the show and on each link. So the editor's fields bind them directly.
 */
export interface ShowDraft extends Omit<Show, 'tags' | 'entries'> {
  /** The show's tags, which the app calls categories. */
  tags: Tag[];
  entries?: ShowEntryDraft[];
}
