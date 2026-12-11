import type { CinemetaDiscoverSearchFilters } from './filters/CinemetaDiscoverSearchFilters';
import type { DiscoverRow } from '@/interfaces/discover/DiscoverRow';
import { CinemetaCatalog } from './CinemetaCatalog';

/**
 * The rows of the Series and Movies tabs, top to bottom: one per catalog of the backend's `cinemeta-metas` endpoint. The
 * sort picks the catalog.
 */
export const CINEMETA_CATALOG_ROWS: DiscoverRow<CinemetaDiscoverSearchFilters>[] = [
  {
    sort: CinemetaCatalog.Top,
    filters: {},
    titleKey: 'discover.rows.popularNow.title',
    subtitleKey: 'discover.rows.popularNow.subtitle',
    icon: 'mdi-fire',
  },
  {
    sort: CinemetaCatalog.Year,
    filters: {},
    titleKey: 'discover.rows.newThisYear.title',
    subtitleKey: 'discover.rows.newThisYear.subtitle',
    icon: 'mdi-calendar-star',
  },
  {
    sort: CinemetaCatalog.ImdbRating,
    filters: {},
    titleKey: 'discover.rows.topRated.title',
    subtitleKey: 'discover.rows.topRated.subtitle',
    icon: 'mdi-star',
  },
];
