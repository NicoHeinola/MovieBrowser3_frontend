/**
 * A message between the Torrents tab and the show editor tab. The Torrents tab says which downloads it added to a show
 * (`added`). An editor tab of that show answers once it follows them (`followed`).
 */
export type DownloadHandoffMessage =
  | {
      type: 'added';
      showId: number;
      /** The added downloads. */
      downloadIds: number[];
    }
  | {
      type: 'followed';
      showId: number;
    };
