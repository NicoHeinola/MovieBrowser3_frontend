/** The backend's limits for a tag (`StoreTagRequest`, `UpdateTagRequest`). Change them together with its `max:` rules. */
export const TAG_REQUEST_LIMITS = {
  /** The most characters in a tag name. */
  name: 100,
} as const;
