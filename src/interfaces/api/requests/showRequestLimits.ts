/** The backend's limits for a show (`StoreShowRequest`, `UpdateShowRequest`). Change them together with its `max:` rules. */
export const SHOW_REQUEST_LIMITS = {
  /** The most characters in the banner address. */
  banner_url: 2048,
  /** The most characters in the card image address. */
  card_image_url: 2048,
  /** The most characters in the preview video address. */
  preview_url: 2048,
  /** The most tags (categories) on one show. */
  tag_ids: 50,
} as const;
