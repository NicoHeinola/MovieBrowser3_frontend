import type { OutsideTorrentSite } from './OutsideTorrentSite';

import { TorrentSite } from '@/enums/torrent/TorrentSite';
import { nyaaSite } from './nyaa/nyaaSite';
import { x1337Site } from './x1337/x1337Site';

/** The torrent sites whose search opens on the site itself. */
export type OutsideTorrentSiteKey = TorrentSite.Nyaa | TorrentSite.X1337;

/** Each site that opens outside, with its mirrors, sorts, filters and search address. */
export const OUTSIDE_TORRENT_SITES: Record<OutsideTorrentSiteKey, OutsideTorrentSite> = {
  [TorrentSite.Nyaa]: nyaaSite,
  [TorrentSite.X1337]: x1337Site,
};
