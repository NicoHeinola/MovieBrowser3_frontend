import type { CinemetaMeta } from '@/interfaces/api/models/CinemetaMeta';
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';
import { TorrentSite } from '@/enums/torrent/TorrentSite';

/**
 * A Cinemeta movie or series in the discover page's shape.
 * @param meta - The movie or series as the backend sends it.
 * @returns The movie or series, its poster as the poster.
 */
export const getCinemetaDiscoverShow = (meta: CinemetaMeta): DiscoverShow => ({
  key: `cinemeta-${meta.id}`,
  sourceId: meta.id,
  name: meta.name,
  posterUrl: meta.poster_url,
  trailerUrl: meta.trailer_url,
  templateUrl: meta.template_url,
  showId: meta.show_id,
  torrentSite: TorrentSite.PirateBay,
});
