/**
 * Where the Torrents page's download buttons put torrents without asking. The page builds it from its URL, so the
 * browsers and the banner only show it and call `add`.
 */
export interface TorrentTarget {
  /** The show's name, or the title a new show is filled in from. */
  name: string;
  imageUrl: string | null;
  /** Whether the torrents start a new show. Only the texts use it. */
  isNewShow: boolean;
  /**
   * Gives the new downloads to the show editor that takes them.
   * @param downloadIds - The added downloads.
   * @returns Nothing.
   */
  add: (downloadIds: number[]) => Promise<void>;
}
