import type { AniListDiscoverRow } from './AniListDiscoverRow';
import type { ApiQueryParams } from '@/interfaces/api/requests/ApiQueryParams';
import { getAniListSeason } from './getAniListSeason';

/**
 * The first page of a row's anime, as the backend's `anilist-anime` endpoint takes it.
 * A season row counts its season from today.
 * @param row - The row.
 * @returns The query.
 */
export const getAniListDiscoverRowQuery = (row: AniListDiscoverRow): ApiQueryParams => {
  if (row.seasonsAhead === undefined) {
    return { sort: row.sort, page: { number: 1 } };
  }

  const { season, year } = getAniListSeason(new Date(), row.seasonsAhead);

  return { sort: row.sort, filter: { season, season_year: String(year) }, page: { number: 1 } };
};
