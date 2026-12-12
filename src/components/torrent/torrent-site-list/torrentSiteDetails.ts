import { TorrentSite } from '@/enums/torrent/TorrentSite';

/** How the site list shows a torrent site. */
export interface TorrentSiteDetails {
  /** The site's name, as the site writes it. */
  title: string;
  /** The i18n key of what the site has, such as anime. */
  contentKey: string;
  /** The site's icon. Not its favicon: nekoBT has none at `/favicon.ico`, and nyaa and 1337x mirrors come and go. */
  icon: string;
  /** Whether a search opens on the site itself instead of listing results here. */
  opensOutside: boolean;
}

/** Each torrent site's name, content, icon and kind. The list shows them in the enum's order. */
export const TORRENT_SITE_DETAILS: Record<TorrentSite, TorrentSiteDetails> = {
  [TorrentSite.NekoBt]: {
    title: 'nekoBT',
    contentKey: 'torrents.nekobt.content',
    icon: 'mdi-cat',
    opensOutside: false,
  },
  [TorrentSite.PirateBay]: {
    title: 'The Pirate Bay',
    contentKey: 'torrents.piratebay.content',
    icon: 'mdi-skull-crossbones',
    opensOutside: false,
  },
  [TorrentSite.Nyaa]: {
    title: 'nyaa',
    contentKey: 'torrents.nyaa.content',
    icon: 'mdi-paw',
    opensOutside: true,
  },
  [TorrentSite.X1337]: {
    title: '1337x',
    contentKey: 'torrents.x1337.content',
    icon: 'mdi-alpha-x-box',
    opensOutside: true,
  },
};
