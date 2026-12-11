import { AniListSeason } from '../AniListSeason';

/** AniList's seasons in their order in a year. Each is three months. */
const SEASONS_IN_YEAR_ORDER = [AniListSeason.Winter, AniListSeason.Spring, AniListSeason.Summer, AniListSeason.Fall];

/**
 * An anime season counted from the one a day is in.
 * @param date - The day to count from.
 * @param seasonsAhead - 0 for the day's own season, 1 for the next one.
 * @returns The season and its year.
 */
export const getAniListSeason = (date: Date, seasonsAhead: number): { season: AniListSeason; year: number } => {
  // Months from the start of the day's year to the start of the season, which can run into the next year
  const monthIndex = date.getMonth() + seasonsAhead * 3;
  const seasonIndex = Math.floor((monthIndex % 12) / 3);

  return {
    // The index is always 0 to 3; the fallback is only for the type checker
    season: SEASONS_IN_YEAR_ORDER[seasonIndex] ?? AniListSeason.Winter,
    year: date.getFullYear() + Math.floor(monthIndex / 12),
  };
};
