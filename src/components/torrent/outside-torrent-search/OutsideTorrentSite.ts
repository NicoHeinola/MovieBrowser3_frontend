import type { OutsideTorrentSiteFilter } from './OutsideTorrentSiteFilter';
import type { OutsideTorrentSiteMirror } from './OutsideTorrentSiteMirror';
import type { SortOption } from '@/interfaces/common/search/SortOption';

/**
 * A torrent site that the backend can't read, such as one behind a Cloudflare check. The app builds the search
 * address, and the browser opens it in a new tab.
 */
export interface OutsideTorrentSite {
  /** The site's name, as the site writes it. */
  title: string;
  /** localStorage key of the remembered settings. */
  storageKey: string;
  /** The mirrors to pick from, the default first. */
  mirrors: OutsideTorrentSiteMirror[];
  /** The sorts for the sort menu, the default first. */
  sortOptions: SortOption[];
  /** The filters, in the order the filter drawer shows them. */
  filters: OutsideTorrentSiteFilter[];
  /**
   * Builds the address of a search.
   * @param mirrorUrl - The mirror to search on, such as `https://nyaa.si`.
   * @param term - The trimmed search term, or an empty string for none.
   * @param filters - The picked value of each filter, by its key.
   * @param sort - The site's sort value.
   * @returns The search address.
   */
  getSearchUrl: (mirrorUrl: string, term: string, filters: Record<string, string>, sort: string) => string;
}
