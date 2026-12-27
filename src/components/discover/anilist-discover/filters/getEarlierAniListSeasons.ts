import type { AniListSeasonOfYear } from './AniListSeasonOfYear';

import { aniListSeasonValue } from './aniListSeasonValue';
import { getAniListSeason } from './getAniListSeason';

/**
 * The seasons before the one a day is in.
 * @param date - The day to count from.
 * @returns The seasons and their years, newest first, back to the first year the backend takes.
 */
export const getEarlierAniListSeasons = (date: Date): AniListSeasonOfYear[] => {
  const seasons: AniListSeasonOfYear[] = [];

  for (let seasonsBack = 1; ; seasonsBack += 1) {
    const earlier = getAniListSeason(date, -seasonsBack);

    if (earlier.year < aniListSeasonValue.minYear) {
      return seasons;
    }

    seasons.push(earlier);
  }
};
