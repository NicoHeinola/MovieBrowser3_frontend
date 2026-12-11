import type { AniListDiscoverRow } from './AniListDiscoverRow';
import { AniListAnimeSort } from '../AniListAnimeSort';

/** The rows of the Anime tab, top to bottom. A season's rows sort by popularity, so the most watched come first. */
export const ANILIST_DISCOVER_ROWS: AniListDiscoverRow[] = [
  {
    sort: AniListAnimeSort.MostTrending,
    titleKey: 'discover.rows.trending.title',
    subtitleKey: 'discover.rows.trending.subtitle',
    icon: 'mdi-fire',
  },
  {
    sort: AniListAnimeSort.MostPopular,
    seasonsAhead: 0,
    titleKey: 'discover.rows.thisSeason.title',
    subtitleKey: 'discover.rows.thisSeason.subtitle',
    icon: 'mdi-calendar-star',
  },
  {
    sort: AniListAnimeSort.MostPopular,
    seasonsAhead: 1,
    titleKey: 'discover.rows.nextSeason.title',
    subtitleKey: 'discover.rows.nextSeason.subtitle',
    icon: 'mdi-calendar-clock',
  },
  {
    sort: AniListAnimeSort.MostPopular,
    titleKey: 'discover.rows.popular.title',
    subtitleKey: 'discover.rows.popular.subtitle',
    icon: 'mdi-account-group',
  },
  {
    sort: AniListAnimeSort.BestScore,
    titleKey: 'discover.rows.topRated.title',
    subtitleKey: 'discover.rows.topRated.subtitle',
    icon: 'mdi-star',
  },
];
