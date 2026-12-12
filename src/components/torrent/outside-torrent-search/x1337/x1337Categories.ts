import type { OutsideTorrentSiteOption } from '../OutsideTorrentSiteOption';

/** The 1337x categories a show or movie can come from, as the names in its addresses; `all` searches every one. */
export const x1337Categories: OutsideTorrentSiteOption[] = [
  { value: 'all', titleKey: 'torrents.x1337.categories.all', icon: 'mdi-shape' },
  { value: 'Movies', titleKey: 'torrents.x1337.categories.movies', icon: 'mdi-movie-open' },
  { value: 'TV', titleKey: 'torrents.x1337.categories.tv', icon: 'mdi-television-classic' },
  { value: 'Anime', titleKey: 'torrents.x1337.categories.anime', icon: 'mdi-cat' },
  { value: 'Documentaries', titleKey: 'torrents.x1337.categories.documentaries', icon: 'mdi-earth' },
];
