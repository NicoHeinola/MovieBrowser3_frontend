import type { TorrentSite } from '@/enums/torrent/TorrentSite';

/** A movie, series or anime of an outside catalog (AniList, Cinemeta), in the one shape the discover page shows. */
export interface DiscoverShow {
  /** Unique among the shows of every catalog, such as `anilist-195539` or `cinemeta-tt0903747`. */
  key: string;
  /** The id in its catalog, which the catalog's details are asked for by: the AniList id or the IMDb id. */
  sourceId: string;
  name: string;
  /** A tall poster or cover. */
  posterUrl: string | null;
  /** A YouTube link. */
  trailerUrl: string | null;
  /** The source's page of this one, which a new show is filled in from. */
  templateUrl: string;
  /** The library's show of this one, or null when it isn't in the library. */
  showId: number | null;
  /** The torrent site that suits this title. The drawer's links to the Torrents page open it. */
  torrentSite: TorrentSite;
}
