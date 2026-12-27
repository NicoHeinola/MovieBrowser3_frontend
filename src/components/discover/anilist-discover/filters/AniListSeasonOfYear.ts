import type { AniListSeason } from './AniListSeason';

/** One season of one year, such as fall 2025. */
export interface AniListSeasonOfYear {
  season: AniListSeason;
  year: number;
}
