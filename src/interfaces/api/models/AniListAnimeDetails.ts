import type { AniListAnime } from './AniListAnime';

/** An anime related to another one, such as its sequel. */
export interface AniListRelation {
  /** Such as `sequel` or `side_story`; null for a relation the app doesn't know yet. */
  relation_type: string | null;
  anime: AniListAnime;
}

/** One AniList anime with the facts, related anime and recommendations that a list of anime leaves out. */
export interface AniListAnimeDetails extends AniListAnime {
  /** Such as `tv` or `movie`; null when not known. */
  format: string | null;
  /** Such as `finished` or `releasing`; null when not known. */
  status: string | null;
  /** The season it started in, of `season_year`. */
  season: string | null;
  /** The minutes of one episode. */
  duration: number | null;
  /** The main studios. */
  studios: string[];
  /** Related anime; manga and adult anime are left out. */
  relations: AniListRelation[];
  /** The anime AniList's users recommend with this one, the best rated first. */
  recommendations: AniListAnime[];
}
