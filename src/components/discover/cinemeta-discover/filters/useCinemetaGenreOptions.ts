import type { SearchFilterOption } from '@/interfaces/common/search/SearchFilterOption';
import { computed } from 'vue';
import { CinemetaType } from '@/enums/discover/CinemetaType';
import { CinemetaGenre } from './CinemetaGenre';
import { CINEMETA_SERIES_ONLY_GENRES } from './cinemetaSeriesOnlyGenres';

/**
 * Provides one chip per genre the type has, named as Cinemeta names it. No chip picked means every genre.
 * @param type - Whether the tab lists series or movies.
 * @returns The options.
 */
export const useCinemetaGenreOptions = (type: CinemetaType) => {
  const genres = Object.values(CinemetaGenre).filter(
    (genre) => type === CinemetaType.Series || !CINEMETA_SERIES_ONLY_GENRES.includes(genre),
  );

  return {
    options: computed<SearchFilterOption[]>(() => genres.map((genre) => ({ value: genre, text: genre }))),
  };
};
