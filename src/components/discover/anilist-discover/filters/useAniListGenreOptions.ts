import type { SearchFilterOption } from '@/interfaces/common/search/SearchFilterOption';
import { computed } from 'vue';

import { AniListGenre } from './AniListGenre';

/**
 * Provides one chip per AniList genre, named as AniList names it.
 * @returns The options.
 */
export const useAniListGenreOptions = () => ({
  options: computed<SearchFilterOption[]>(() =>
    Object.values(AniListGenre).map((genre) => ({ value: genre, text: genre })),
  ),
});
