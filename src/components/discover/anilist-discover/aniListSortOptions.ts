import type { SortOption } from '@/interfaces/common/search/SortOption';
import { AniListAnimeSort } from './AniListAnimeSort';

/** The sorts the Anime tab offers. The first is the default, as the backend's. */
export const aniListSortOptions: SortOption[] = [
  {
    value: AniListAnimeSort.MostPopular,
    titleKey: 'discover.sort.mostPopular',
    icon: 'mdi-account-group',
  },
  {
    value: AniListAnimeSort.MostTrending,
    titleKey: 'discover.sort.mostTrending',
    icon: 'mdi-fire',
  },
  {
    value: AniListAnimeSort.BestScore,
    titleKey: 'discover.sort.bestScore',
    icon: 'mdi-star',
  },
];
