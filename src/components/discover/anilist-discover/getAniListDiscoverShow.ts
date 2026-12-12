import type { AniListAnime } from '@/interfaces/api/models/AniListAnime';
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';
import { TorrentSite } from '@/enums/torrent/TorrentSite';

/**
 * An AniList anime in the discover page's shape.
 * @param anime - The anime as the backend sends it.
 * @returns The anime, its cover as the poster.
 */
export const getAniListDiscoverShow = (anime: AniListAnime): DiscoverShow => ({
  key: `anilist-${anime.id}`,
  sourceId: String(anime.id),
  name: anime.title,
  posterUrl: anime.cover_url,
  trailerUrl: anime.trailer_url,
  templateUrl: anime.template_url,
  showId: anime.show_id,
  torrentSite: TorrentSite.NekoBt,
});
