/**
 * The backend's limits for a season or movie (`StoreShowEntryRequest`, `UpdateShowEntryRequest`). Change them together
 * with its `max:` rules.
 */
export const SHOW_ENTRY_REQUEST_LIMITS = {
  /** The most characters in the name. */
  name: 255,
  /** The most links on one season or movie. */
  links: 20,
  /** The limits of each link (`links.*`). */
  link: {
    /** The most characters in a link's address. */
    url: 2048,
  },
} as const;
