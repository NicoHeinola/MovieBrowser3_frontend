/**
 * Where the Torrents page's download buttons put torrents without asking. The page builds it from its URL, so the
 * browsers and the banner only show it and call `add`.
 */
export interface TorrentTarget {
  /** The show's name, or the title of a new show that isn't saved yet. */
  name: string;
  imageUrl: string | null;
  /**
   * Gives the new downloads to the show editor that takes them.
   * @param downloadIds - The added downloads.
   * @returns Nothing.
   */
  add: (downloadIds: number[]) => Promise<void>;
}
