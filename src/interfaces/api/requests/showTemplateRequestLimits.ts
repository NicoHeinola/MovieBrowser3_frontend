/** The backend's limits for a show template (`ShowShowTemplateRequest`). Change them together with its `max:` rules. */
export const SHOW_TEMPLATE_REQUEST_LIMITS = {
  /** The most characters in the link to read the show from. */
  url: 2048,
} as const;
