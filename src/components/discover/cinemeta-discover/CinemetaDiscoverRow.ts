import type { CinemetaCatalog } from './CinemetaCatalog';
import type { DiscoverRow } from '@/interfaces/discover/DiscoverRow';

/** A row of the Series or Movies tab: the first titles of a Cinemeta catalog. */
export interface CinemetaDiscoverRow extends DiscoverRow {
  catalog: CinemetaCatalog;
}
