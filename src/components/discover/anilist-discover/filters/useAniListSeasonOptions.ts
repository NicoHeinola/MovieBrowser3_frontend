import type { SearchFilterOption } from '@/interfaces/common/search/SearchFilterOption';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { AniListSeasonFilter } from './AniListSeasonFilter';

/**
 * Provides the season filter's chips: this season and the next one. No chip picked means every season.
 * @returns The options.
 */
export const useAniListSeasonOptions = () => {
  const { t } = useI18n();

  return {
    options: computed<SearchFilterOption[]>(() =>
      [AniListSeasonFilter.ThisSeason, AniListSeasonFilter.NextSeason].map((season) => ({
        value: season,
        text: t(`discover.filters.seasons.${season}`),
      })),
    ),
  };
};
