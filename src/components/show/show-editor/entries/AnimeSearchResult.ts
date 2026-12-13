/** One anime a search found, in the same shape for every site. */
export interface AnimeSearchResult {
  id: number;
  title: string;
  /** The anime's page on the site it was found on. */
  url: string;
  imageUrl: string | null;
  /** The details under the title, comma-separated. */
  details: string;
}
