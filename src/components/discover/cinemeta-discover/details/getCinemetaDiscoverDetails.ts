import type { CinemetaMetaDetails } from '@/interfaces/api/models/CinemetaMetaDetails';
import type { DiscoverDetails } from '@/interfaces/discover/DiscoverDetails';
import { getCinemetaDiscoverShow } from '../getCinemetaDiscoverShow';
import { getCinemetaDiscoverFacts } from './getCinemetaDiscoverFacts';

/**
 * A Cinemeta movie or series with its details, in the discover drawer's shape. An empty group is left out.
 * @param meta - The movie or series as the backend sends it.
 * @returns The details.
 */
export const getCinemetaDiscoverDetails = (meta: CinemetaMetaDetails): DiscoverDetails => {
  const relatedShows = meta.related.map((related) => ({ show: getCinemetaDiscoverShow(related) }));

  return {
    show: getCinemetaDiscoverShow(meta),
    description: meta.description,
    bannerUrl: meta.background_url ?? meta.poster_url,
    genres: meta.genres,
    facts: getCinemetaDiscoverFacts(meta),
    links: [{ siteName: 'IMDb', url: meta.template_url }],
    relatedGroups: relatedShows.length > 0 ? [{ titleKey: 'discover.related.moreLikeThis', shows: relatedShows }] : [],
  };
};
