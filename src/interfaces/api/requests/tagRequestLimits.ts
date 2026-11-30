/** The backend's limits for a tag (`StoreTagRequest`, `UpdateTagRequest`). Change them together with its `max:` rules. */
export const TAG_REQUEST_LIMITS = {
  /** The most characters in a tag name. */
  name: 100,
  /** The most characters in a tag's icon name. */
  icon: 255,
} as const;
