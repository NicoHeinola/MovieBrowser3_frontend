import type { CinemetaType } from '@/enums/discover/CinemetaType';

/** One movie or series of a Cinemeta catalog, with what the app knows about it. Details it doesn't know are null. */
export interface CinemetaMeta {
  /** The IMDb id, such as `tt0903747`. */
  id: string;
  type: CinemetaType;
  name: string;
  description: string | null;
  /** A poster, 300 by 450 pixels. */
  poster_url: string | null;
  /** A wide still. */
  background_url: string | null;
  /** The title drawn as a picture, on a clear background. */
  logo_url: string | null;
  /** A YouTube link. */
  trailer_url: string | null;
  genres: string[];
  /** IMDb's rating as it writes it, such as `8.4`; null until IMDb has one. */
  imdb_rating: string | null;
  /** The year, or the years a series ran, such as `2008–2013` or `2023–`. */
  release_info: string | null;
  /** The IMDb page a new show is filled in from. */
  template_url: string;
  /** The library's show of this title, or null when it isn't in the library. */
  show_id: number | null;
}
