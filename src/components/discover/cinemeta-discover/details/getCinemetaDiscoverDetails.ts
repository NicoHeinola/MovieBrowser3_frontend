import type { CinemetaMetaDetails } from '@/interfaces/api/models/CinemetaMetaDetails';
import type { DiscoverCredit, DiscoverDetails } from '@/interfaces/discover/DiscoverDetails';
import { getCinemetaDiscoverShow } from '../getCinemetaDiscoverShow';
import { getCinemetaDiscoverFacts } from './getCinemetaDiscoverFacts';

/**
 * A Cinemeta movie or series with its details, in the discover drawer's shape. Empty credits and groups are left out.
 * @param meta - The movie or series as the backend sends it.
 * @returns The details.
 */
export const getCinemetaDiscoverDetails = (meta: CinemetaMetaDetails): DiscoverDetails => {
  const credits: DiscoverCredit[] = [
    { labelKey: 'discover.credits.cast', names: meta.cast },
    { labelKey: 'discover.credits.directors', names: meta.directors },
    { labelKey: 'discover.credits.writers', names: meta.writers },
  ];

  const relatedShows = meta.related.map((related) => ({ show: getCinemetaDiscoverShow(related) }));

  return {
    show: getCinemetaDiscoverShow(meta),
    description: meta.description,
    bannerUrl: meta.background_url ?? meta.poster_url,
    genres: meta.genres,
    facts: getCinemetaDiscoverFacts(meta),
    credits: credits.filter((credit) => credit.names.length > 0),
    links: [{ siteName: 'IMDb', url: meta.template_url }],
    relatedGroups: relatedShows.length > 0 ? [{ titleKey: 'discover.related.moreLikeThis', shows: relatedShows }] : [],
  };
};
