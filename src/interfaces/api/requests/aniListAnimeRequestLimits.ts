/** The backend's limits for an AniList search (`IndexAniListAnimeRequest`). Change them together with its `max:` rules. */
export const ANILIST_ANIME_REQUEST_LIMITS = {
  /** The most characters in the search (`filter.search`). */
  search: 100,
} as const;
