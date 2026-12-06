import type { DownloadableTorrent } from './download/DownloadableTorrent';

/** What the torrent table needs of a search result, from any torrent site. */
export interface TorrentTableRow extends DownloadableTorrent {
  id: string;
  uploaded_at: string;
  seeders: number;
  leechers: number;
  /** The torrent's page on its site. */
  view_url: string;
}
