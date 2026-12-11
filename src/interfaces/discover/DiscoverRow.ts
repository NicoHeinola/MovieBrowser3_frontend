/**
 * One row of a discover tab, with its heading: a preset of the tab's search. "See all" opens it as a grid with pages.
 */
export interface DiscoverRow<TFilters> {
  /** The i18n key of the heading. Unique among a tab's rows. */
  titleKey: string;
  /** The i18n key of the line under the heading. */
  subtitleKey: string;
  icon: string;
  /** The backend sort of the row's titles, one of the tab's sort values. */
  sort: string;
  /** The filters the row sets. The other filters filter nothing. */
  filters: Partial<TFilters>;
}
