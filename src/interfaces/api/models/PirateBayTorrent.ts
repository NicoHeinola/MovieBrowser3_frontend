import type { PirateBayKind } from '@/enums/torrent/PirateBayKind';
import type { PirateBayUploaderStatus } from '@/enums/torrent/PirateBayUploaderStatus';

/** One torrent of a Pirate Bay search. Its links point at the site, except the magnet, which works anywhere. */
export interface PirateBayTorrent {
  /** The site's id. */
  id: string;
  title: string;
  size_bytes: number;
  uploaded_at: string;
  seeders: number;
  leechers: number;
  file_count: number;
  /** Who uploaded it, or null when anonymous. */
  uploader: string | null;
  /** Null for a status the app doesn't know. */
  uploader_status: PirateBayUploaderStatus | null;
  kind: PirateBayKind;
  /** The IMDb id the uploader gave, such as `tt22248376`. */
  imdb_id: string | null;
  magnet_url: string;
  /** Always null: the site has no `.torrent` files. */
  torrent_url: string | null;
  /** The torrent's page on the site. */
  view_url: string;
  /** The show's page that fills a new show in, or null when there is none. */
  media_url: string | null;
}
