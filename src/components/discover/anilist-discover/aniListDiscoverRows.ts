import type { AniListDiscoverSearchFilters } from './filters/AniListDiscoverSearchFilters';
import type { DiscoverRow } from '@/interfaces/discover/DiscoverRow';
import { AniListAnimeSort } from './AniListAnimeSort';
import { AniListSeasonFilter } from './filters/AniListSeasonFilter';

/** The rows of the Anime tab, top to bottom. A season's rows sort by popularity, so the most watched come first. */
export const ANILIST_DISCOVER_ROWS: DiscoverRow<AniListDiscoverSearchFilters>[] = [
  {
    sort: AniListAnimeSort.MostTrending,
    filters: {},
    titleKey: 'discover.rows.trending.title',
    subtitleKey: 'discover.rows.trending.subtitle',
    icon: 'mdi-fire',
  },
  {
    sort: AniListAnimeSort.MostPopular,
    filters: { season: AniListSeasonFilter.ThisSeason },
    titleKey: 'discover.rows.thisSeason.title',
    subtitleKey: 'discover.rows.thisSeason.subtitle',
    icon: 'mdi-calendar-star',
  },
  {
    sort: AniListAnimeSort.MostPopular,
    filters: { season: AniListSeasonFilter.NextSeason },
    titleKey: 'discover.rows.nextSeason.title',
    subtitleKey: 'discover.rows.nextSeason.subtitle',
    icon: 'mdi-calendar-clock',
  },
  {
    sort: AniListAnimeSort.MostPopular,
    filters: { season: AniListSeasonFilter.LastSeason },
    titleKey: 'discover.rows.lastSeason.title',
    subtitleKey: 'discover.rows.lastSeason.subtitle',
    icon: 'mdi-history',
  },
  {
    sort: AniListAnimeSort.MostPopular,
    filters: {},
    titleKey: 'discover.rows.popular.title',
    subtitleKey: 'discover.rows.popular.subtitle',
    icon: 'mdi-account-group',
  },
  {
    sort: AniListAnimeSort.BestScore,
    filters: {},
    titleKey: 'discover.rows.topRated.title',
    subtitleKey: 'discover.rows.topRated.subtitle',
    icon: 'mdi-star',
  },
];
