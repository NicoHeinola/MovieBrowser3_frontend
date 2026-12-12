import type { OutsideTorrentSearchSettings } from './OutsideTorrentSearchSettings';
import type { OutsideTorrentSite } from './OutsideTorrentSite';

/**
 * Builds the settings a new browser starts with: the first mirror, the first sort and each filter's default.
 * @param site - The site.
 * @returns The default settings.
 */
export const getDefaultOutsideTorrentSearchSettings = (site: OutsideTorrentSite): OutsideTorrentSearchSettings => ({
  mirror: site.mirrors[0].host,
  sort: site.sortOptions[0].value,
  filters: Object.fromEntries(site.filters.map((filter) => [filter.key, filter.defaultValue])),
});
