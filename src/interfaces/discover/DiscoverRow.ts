/** One row of the discover page, with its heading. Each source adds what it asks its backend endpoint for. */
export interface DiscoverRow {
  /** The i18n key of the heading. Unique among a tab's rows. */
  titleKey: string;
  /** The i18n key of the line under the heading. */
  subtitleKey: string;
  icon: string;
}
