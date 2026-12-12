import type { CinemetaMeta } from './CinemetaMeta';

/** One Cinemeta movie or series with its cast, crew, episode counts and titles like it. */
export interface CinemetaMetaDetails extends CinemetaMeta {
  /** Such as `49 min`, for one episode of a series. */
  runtime: string | null;
  /** A series' status, such as `Ended` or `Continuing`, as Cinemeta writes it. */
  status: string | null;
  /** The best known actors. */
  cast: string[];
  directors: string[];
  writers: string[];
  country: string | null;
  /** Such as `Won 16 Primetime Emmys`, as Cinemeta writes it. */
  awards: string | null;
  /** A series' seasons, without the specials; null for a movie. */
  season_count: number | null;
  /** A series' episodes, without the specials; null for a movie. */
  episode_count: number | null;
  /** The most popular titles of its first genre. Cinemeta knows no related titles. */
  related: CinemetaMeta[];
}
