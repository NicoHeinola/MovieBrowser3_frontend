import type { CinemetaDiscoverRow } from './CinemetaDiscoverRow';
import { CinemetaCatalog } from './CinemetaCatalog';

/** The rows of the Series and Movies tabs, top to bottom: one per catalog of the backend's `cinemeta-metas` endpoint. */
export const CINEMETA_CATALOG_ROWS: CinemetaDiscoverRow[] = [
  {
    catalog: CinemetaCatalog.Top,
    titleKey: 'discover.rows.popularNow.title',
    subtitleKey: 'discover.rows.popularNow.subtitle',
    icon: 'mdi-fire',
  },
  {
    catalog: CinemetaCatalog.Year,
    titleKey: 'discover.rows.newThisYear.title',
    subtitleKey: 'discover.rows.newThisYear.subtitle',
    icon: 'mdi-calendar-star',
  },
  {
    catalog: CinemetaCatalog.ImdbRating,
    titleKey: 'discover.rows.topRated.title',
    subtitleKey: 'discover.rows.topRated.subtitle',
    icon: 'mdi-star',
  },
];
