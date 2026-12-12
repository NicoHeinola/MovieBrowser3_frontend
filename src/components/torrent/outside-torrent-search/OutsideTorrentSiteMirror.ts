/** One mirror of a torrent site that opens outside, which the search button can open. */
export interface OutsideTorrentSiteMirror {
  /** Host name shown in the mirror menu, such as `nyaa.si`. */
  host: string;
  /** Address the search is opened on, without a trailing slash. */
  url: string;
}
