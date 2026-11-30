export interface NavigationLinkItem {
  label: string;
  routeName: string;
  icon?: string;
  /** Counts to show on some of the page's tabs, keyed by the tab's value, such as the active downloads. */
  tabBadges?: Partial<Record<string, number>>;
}
