/**
 * The backend's limits for a website (`StoreWebsiteRequest`, `UpdateWebsiteRequest`). Change them together with its
 * `max:` rules.
 */
export const WEBSITE_REQUEST_LIMITS = {
  /** The most characters in the address. */
  url: 2048,
  /** The most characters in the title. */
  title: 255,
  /** The most characters in the icon or image address. */
  icon: 255,
  /** The most characters in the description. */
  description: 5000,
  /** The most tags on one website. */
  tag_ids: 50,
} as const;
