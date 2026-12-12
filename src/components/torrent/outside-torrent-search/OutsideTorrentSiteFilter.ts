import type { OutsideTorrentSiteOption } from './OutsideTorrentSiteOption';

/** One filter of a torrent site that opens outside. Each filter picks one of its options. */
export interface OutsideTorrentSiteFilter {
  /** Field of the filter in the search settings, and its URL query param. */
  key: string;
  /** i18n key of the section title in the filter drawer. */
  titleKey: string;
  /** The choices, in the order the drawer shows them. */
  options: OutsideTorrentSiteOption[];
  /** The value that filters nothing, which clearing the filters picks. */
  emptyValue: string;
  /** The value a new browser starts with. A value other than `emptyValue` counts as an active filter. */
  defaultValue: string;
}
