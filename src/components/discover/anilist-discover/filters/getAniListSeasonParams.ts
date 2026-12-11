import { AniListSeasonFilter } from './AniListSeasonFilter';
import { getAniListSeason } from './getAniListSeason';

/** How many seasons after today's each choice of the season filter is. */
const SEASONS_AHEAD: Record<Exclude<AniListSeasonFilter, AniListSeasonFilter.Any>, number> = {
  [AniListSeasonFilter.ThisSeason]: 0,
  [AniListSeasonFilter.NextSeason]: 1,
};

/**
 * The backend params of a season filter choice, counted from today.
 * @param value - The picked choice.
 * @returns `season` and `season_year`, or nothing for every season.
 */
export const getAniListSeasonParams = (value: string): Record<string, string> => {
  if (!(value in SEASONS_AHEAD)) {
    return {};
  }

  const { season, year } = getAniListSeason(new Date(), SEASONS_AHEAD[value as keyof typeof SEASONS_AHEAD]);

  return { season, season_year: String(year) };
};
