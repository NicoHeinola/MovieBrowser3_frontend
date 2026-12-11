import type { AniListAnimeSort } from '../AniListAnimeSort';
import type { DiscoverRow } from '@/interfaces/discover/DiscoverRow';

/** A row of the Anime tab: the anime that AniList lists first in an order, optionally of one season only. */
export interface AniListDiscoverRow extends DiscoverRow {
  sort: AniListAnimeSort;
  /** Only anime of a season: 0 for this season, 1 for the next one. Unset for anime of every season. */
  seasonsAhead?: number;
}
