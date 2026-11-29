/**
 * The backend's limits for a show title (`StoreShowTitleRequest`, `UpdateShowTitleRequest`). Change them together with
 * its `max:` rules.
 */
export const SHOW_TITLE_REQUEST_LIMITS = {
  /** The most characters in a title. */
  title: 255,
} as const;
