import type { ShowDraft } from '@/components/show/show-editor';

import { TorrentSite } from '@/enums/torrent/TorrentSite';
import { getWebsiteHostname } from '@/utils/website/getWebsiteHostname';

/** The torrent site that suits a show, by the hostname of a page about the show. */
const TORRENT_SITES: Record<string, TorrentSite> = {
  'anilist.co': TorrentSite.NekoBt,
  'myanimelist.net': TorrentSite.NekoBt,
  'nekobt.to': TorrentSite.NekoBt,
  'imdb.com': TorrentSite.PirateBay,
};

/**
 * The torrent site to search for a show, from the links of its seasons and movies. The first link to a known site
 * decides, so an anime page means nekoBT and an IMDb page means The Pirate Bay.
 * @param show - The show in the editor.
 * @returns The site, or undefined when no link tells.
 */
export const getShowTorrentSite = (show: Pick<ShowDraft, 'entries'>): TorrentSite | undefined =>
  (show.entries ?? [])
    .flatMap((entry) => entry.links ?? [])
    .map((link) => TORRENT_SITES[getWebsiteHostname(link.url)])
    .find((site) => site !== undefined);
