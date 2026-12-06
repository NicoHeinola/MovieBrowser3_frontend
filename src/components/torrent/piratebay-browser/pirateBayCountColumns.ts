import type { PirateBayTorrent } from '@/interfaces/api/models/PirateBayTorrent';
import type { TorrentCountColumn } from '@/interfaces/torrent/TorrentCountColumn';

/** The count columns of the Pirate Bay's results. The API can't sort by file count. */
export const pirateBayCountColumns: TorrentCountColumn<PirateBayTorrent>[] = [
  { key: 'seeders', icon: 'mdi-arrow-up-bold', titleKey: 'torrents.seeders', sortField: 'seeders' },
  { key: 'leechers', icon: 'mdi-arrow-down-bold', titleKey: 'torrents.leechers', sortField: 'leechers' },
  { key: 'file_count', icon: 'mdi-file-multiple-outline', titleKey: 'torrents.files', sortField: null },
];
