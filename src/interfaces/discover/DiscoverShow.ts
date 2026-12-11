/** A movie, series or anime of an outside catalog (AniList, Cinemeta), in the one shape the discover page shows. */
export interface DiscoverShow {
  /** Unique among the shows of every catalog, such as `anilist-195539` or `cinemeta-tt0903747`. */
  key: string;
  name: string;
  /** A tall poster or cover. */
  posterUrl: string | null;
  /** A YouTube link. */
  trailerUrl: string | null;
  /** The library's show of this one, or null when it isn't in the library. */
  showId: number | null;
}
