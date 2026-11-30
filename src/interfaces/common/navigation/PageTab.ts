/** One tab of a page. Its route lists them in `meta.tabs`, the default first. */
export interface PageTab {
  /** The tab's URL path segment, such as `users` in `/admin/settings/users`. The default tab has none in the URL. */
  value: string;
  /** The i18n key of the tab's title. */
  titleKey: string;
  /** The tab's icon, such as `mdi-account-group`. */
  icon: string;
}
