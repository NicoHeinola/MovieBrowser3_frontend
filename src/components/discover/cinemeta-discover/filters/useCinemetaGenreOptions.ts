import type { SearchFilterOption } from '@/interfaces/common/search/SearchFilterOption';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { CinemetaType } from '@/enums/discover/CinemetaType';
import { CINEMETA_ALL_GENRES } from './cinemetaAllGenres';
import { CinemetaGenre } from './CinemetaGenre';
import { CINEMETA_SERIES_ONLY_GENRES } from './cinemetaSeriesOnlyGenres';

/**
 * Provides the genre filter's chips: every genre first, then each genre the type has, named as Cinemeta names it.
 * @param type - Whether the tab lists series or movies.
 * @returns The options.
 */
export const useCinemetaGenreOptions = (type: CinemetaType) => {
  const { t } = useI18n();

  const genres = Object.values(CinemetaGenre).filter(
    (genre) => type === CinemetaType.Series || !CINEMETA_SERIES_ONLY_GENRES.includes(genre),
  );

  return {
    options: computed<SearchFilterOption[]>(() => [
      { value: CINEMETA_ALL_GENRES, text: t('discover.filters.allGenres') },
      ...genres.map((genre) => ({ value: genre, text: genre })),
    ]),
  };
};
