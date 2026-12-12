/** What a search on a site that opens outside remembers between visits: everything but the search term. */
export interface OutsideTorrentSearchSettings {
  /** Host of the picked mirror. */
  mirror: string;
  /** The site's sort value, such as `-size`. */
  sort: string;
  /** The picked value of each filter, by the filter's key. */
  filters: Record<string, string>;
}
