import { AniListSeasonFilter } from './AniListSeasonFilter';
import { aniListSeasonValue } from './aniListSeasonValue';
import { getAniListSeason } from './getAniListSeason';

/** How many seasons after today's each choice of the season filter is. */
const SEASONS_AHEAD: Record<Exclude<AniListSeasonFilter, AniListSeasonFilter.Any>, number> = {
  [AniListSeasonFilter.LastSeason]: -1,
  [AniListSeasonFilter.ThisSeason]: 0,
  [AniListSeasonFilter.NextSeason]: 1,
};

/**
 * Finds the season and year of a season filter value.
 * @param value - A choice counted from today, or a named season.
 * @returns The season and year, or null for every season or a value it does not know.
 */
const getPickedSeason = (value: string) =>
  Object.hasOwn(SEASONS_AHEAD, value)
    ? getAniListSeason(new Date(), SEASONS_AHEAD[value as keyof typeof SEASONS_AHEAD])
    : aniListSeasonValue.read(value);

/**
 * The backend params of a season filter value.
 * @param value - The picked value.
 * @returns `season` and `season_year`, or nothing for every season.
 */
export const getAniListSeasonParams = (value: string): Record<string, string> => {
  const picked = getPickedSeason(value);

  return picked ? { season: picked.season, season_year: String(picked.year) } : {};
};
