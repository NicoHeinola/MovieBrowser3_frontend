/** One link of an entry, as its create and update requests send it. */
export interface ShowEntryLinkRequest {
  url: string;
  /** What the link is, such as "Trailer": exactly one tag id. */
  tag_ids: number[];
}
