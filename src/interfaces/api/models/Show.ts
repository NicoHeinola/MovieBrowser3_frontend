import type { ShowEntry } from './ShowEntry';
import type { ShowLink } from './ShowLink';
import type { ShowTitle } from './ShowTitle';
import type { ShowWatchProgress } from './ShowWatchProgress';
import type { Tag } from './Tag';

export interface Show {
  id: number;
  banner_url: string; // More horizontal
  card_image_url: string; // More vertical
  preview_url: string | null;
  description: string;
  titles: ShowTitle[];
  /** The show's tags, which the app calls categories. */
  tags?: Tag[];
  entries?: ShowEntry[];
  outgoing_links?: ShowLink[]; // Links where this show is the source (i.e. outgoing links)
  incoming_links?: ShowLink[]; // Links where this show is the target (i.e. incoming links)
  watch_progress?: ShowWatchProgress | null; // The episode the current user last started
  created_at: string;
  updated_at: string;
}
