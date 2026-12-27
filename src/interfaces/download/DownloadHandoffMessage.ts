/**
 * A message between the Torrents tab and the show editor tab. The Torrents tab says which downloads it added to a show
 * (`added`). The editor tab of that show answers once it follows them (`followed`).
 */
export type DownloadHandoffMessage =
  | {
      type: 'added';
      /** The show's id, or the draft key of a new show, which has no id yet. */
      editorId: number | string;
      /** The added downloads. */
      downloadIds: number[];
    }
  | {
      type: 'followed';
      /** The `editorId` of the message it answers. */
      editorId: number | string;
    };
