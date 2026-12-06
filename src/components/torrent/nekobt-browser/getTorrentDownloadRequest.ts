import type { DownloadableTorrent } from './download-dialog/DownloadableTorrent';
import type { CreateDownloadRequest } from '@/interfaces/api/requests/CreateDownloadRequest';

/**
 * The request that hands a search result to qBittorrent, named as the site names it.
 * @param torrent - The search result.
 * @returns The request.
 */
export const getTorrentDownloadRequest = (torrent: DownloadableTorrent): CreateDownloadRequest => ({
  magnet_url: torrent.magnet_url,
  torrent_url: torrent.torrent_url,
  name: torrent.title,
});
