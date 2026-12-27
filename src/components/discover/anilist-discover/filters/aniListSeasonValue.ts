import type { AniListSeasonOfYear } from './AniListSeasonOfYear';

import { AniListSeason } from './AniListSeason';

/** The first year the backend takes a season of. */
const MIN_YEAR = 1900;

/** The last year the backend takes a season of. */
const MAX_YEAR = 2100;

/**
 * Writes one season of one year as the season filter's value, such as `2025-fall`.
 * @param season - The season.
 * @param year - The season's year.
 * @returns The value.
 */
const write = (season: AniListSeason, year: number): string => `${year}-${season}`;

/**
 * Reads the season and year of a season filter value.
 * @param value - The value, which can come from a hand-typed URL.
 * @returns The season and year, or null when the value names no season the backend takes.
 */
const read = (value: string): AniListSeasonOfYear | null => {
  const [yearText, season, ...rest] = value.split('-');
  const year = Number(yearText);

  if (
    rest.length > 0 ||
    !/^\d{4}$/.test(yearText ?? '') ||
    !Object.values(AniListSeason).includes(season as AniListSeason)
  ) {
    return null;
  }

  return year >= MIN_YEAR && year <= MAX_YEAR ? { season: season as AniListSeason, year } : null;
};

/** A named season as the season filter's value. */
export const aniListSeasonValue = {
  minYear: MIN_YEAR,
  write,
  read,
};
