/**
 * The backend's limits for an episode (`StoreEpisodeRequest`, `UpdateEpisodeRequest`). Change them together with its
 * `max:` rules.
 */
export const EPISODE_REQUEST_LIMITS = {
  /** The most characters in the name. */
  name: 255,
} as const;
