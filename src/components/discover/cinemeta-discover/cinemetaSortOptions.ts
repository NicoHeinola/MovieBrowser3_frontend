import type { SortOption } from '@/interfaces/common/search/SortOption';
import { CinemetaCatalog } from './CinemetaCatalog';

/**
 * The sorts the Series and Movies tabs offer. Each is a Cinemeta catalog: Cinemeta can't sort, it only has catalogs in
 * its own orders. The first is the default.
 */
export const cinemetaSortOptions: SortOption[] = [
  {
    value: CinemetaCatalog.Top,
    titleKey: 'discover.sort.mostPopular',
    icon: 'mdi-fire',
  },
  {
    value: CinemetaCatalog.ImdbRating,
    titleKey: 'discover.sort.bestRated',
    icon: 'mdi-star',
  },
  {
    value: CinemetaCatalog.Year,
    titleKey: 'discover.sort.newThisYear',
    icon: 'mdi-calendar-star',
  },
];
