/** One anime of an AniList catalog, with what the app knows about it. Details AniList doesn't know are null. */
export interface AniListAnime {
  /** AniList's anime id. */
  id: number;
  /** The same anime's MyAnimeList id. */
  mal_id: number | null;
  /** The English title, or the romanized Japanese one when there is no English one. */
  title: string;
  /** Plain text, with paragraphs split by empty lines. */
  description: string | null;
  /** A tall cover, about 460 by 650 pixels. */
  cover_url: string | null;
  /** A wide still, about 1900 by 400 pixels. */
  banner_url: string | null;
  /** A YouTube link. */
  trailer_url: string | null;
  genres: string[];
  /** From 0 to 100. */
  average_score: number | null;
  /** Null while it airs or when not known. */
  episodes: number | null;
  season_year: number | null;
  /** The AniList page a new show is filled in from. */
  template_url: string;
  /** The library's show of this anime, or null when it isn't in the library. */
  show_id: number | null;
}
