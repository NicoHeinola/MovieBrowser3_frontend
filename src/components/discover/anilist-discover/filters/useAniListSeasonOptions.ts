import type { SearchFilterOption } from '@/interfaces/common/search/SearchFilterOption';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { AniListSeasonFilter } from './AniListSeasonFilter';
import { aniListSeasonValue } from './aniListSeasonValue';
import { getEarlierAniListSeasons } from './getEarlierAniListSeasons';

/**
 * Provides the season filter's options, newest first: next, this and last season, then every earlier season by name.
 * Last season is in both parts: its name keeps meaning the same season after a new one starts.
 * @returns The options.
 */
export const useAniListSeasonOptions = () => {
  const { t } = useI18n();

  return {
    options: computed<SearchFilterOption[]>(() => [
      ...[AniListSeasonFilter.NextSeason, AniListSeasonFilter.ThisSeason, AniListSeasonFilter.LastSeason].map(
        (season) => ({ value: season, text: t(`discover.filters.seasons.${season}`) }),
      ),
      ...getEarlierAniListSeasons(new Date()).map(({ season, year }) => ({
        value: aniListSeasonValue.write(season, year),
        text: t(`discover.anilist.seasons.${season}`, { year }),
      })),
    ]),
  };
};
