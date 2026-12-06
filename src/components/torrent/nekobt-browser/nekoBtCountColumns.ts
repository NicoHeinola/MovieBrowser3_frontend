import type { NekoBtTorrent } from '@/interfaces/api/models/NekoBtTorrent';
import type { TorrentCountColumn } from '@/interfaces/torrent/TorrentCountColumn';

/** The count columns of nekoBT's results, all sortable. */
export const nekoBtCountColumns: TorrentCountColumn<NekoBtTorrent>[] = [
  { key: 'seeders', icon: 'mdi-arrow-up-bold', titleKey: 'torrents.seeders', sortField: 'seeders' },
  { key: 'leechers', icon: 'mdi-arrow-down-bold', titleKey: 'torrents.leechers', sortField: 'leechers' },
  { key: 'downloads', icon: 'mdi-check-all', titleKey: 'torrents.downloads', sortField: 'downloads' },
];
