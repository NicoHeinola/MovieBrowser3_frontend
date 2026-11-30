import type { RouteLocationRaw } from 'vue-router';

/** A page, or a tab of a page, that the navigation's search can open by its name. */
export interface QuickSearchPage {
  /** The page's or the tab's name, such as "Backups". */
  title: string;
  /** The page a tab belongs to, such as "Settings". Empty for a page without tabs. */
  subtitle?: string;
  /** The page's or the tab's icon. */
  icon: string;
  /** Where it opens. */
  to: RouteLocationRaw;
}
