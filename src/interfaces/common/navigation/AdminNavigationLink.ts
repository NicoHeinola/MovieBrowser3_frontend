/** A link of the admin area's navigation, to one admin page. */
export interface AdminNavigationLink {
  /** The i18n key of the link's text. */
  labelKey: string;
  /** The route the link opens. Its `meta.tabs` are the page's tabs. */
  routeName: string;
  /** The link's icon. */
  icon: string;
}
