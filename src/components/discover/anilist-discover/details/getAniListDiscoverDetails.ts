import type { AniListAnimeDetails } from '@/interfaces/api/models/AniListAnimeDetails';
import type { DiscoverDetails, DiscoverLink, DiscoverRelatedGroup } from '@/interfaces/discover/DiscoverDetails';
import { getAniListDiscoverShow } from '../getAniListDiscoverShow';
import { getAniListDiscoverFacts } from './getAniListDiscoverFacts';
import { MYANIMELIST_ANIME_URL } from './myAnimeListAnimeUrl';

/**
 * An AniList anime with its details, in the discover drawer's shape. Empty groups of related anime are left out.
 * @param anime - The anime as the backend sends it.
 * @returns The details.
 */
export const getAniListDiscoverDetails = (anime: AniListAnimeDetails): DiscoverDetails => {
  const links: DiscoverLink[] = [{ siteName: 'AniList', url: anime.template_url }];
  if (anime.mal_id !== null) {
    links.push({ siteName: 'MyAnimeList', url: `${MYANIMELIST_ANIME_URL}${anime.mal_id}` });
  }

  const relatedGroups: DiscoverRelatedGroup[] = [
    {
      titleKey: 'discover.related.related',
      shows: anime.relations.map((relation) => ({
        show: getAniListDiscoverShow(relation.anime),
        relationKey: relation.relation_type ? `discover.anilist.relations.${relation.relation_type}` : undefined,
      })),
    },
    {
      titleKey: 'discover.related.recommended',
      shows: anime.recommendations.map((recommendation) => ({ show: getAniListDiscoverShow(recommendation) })),
    },
  ];

  return {
    show: getAniListDiscoverShow(anime),
    description: anime.description,
    bannerUrl: anime.banner_url ?? anime.cover_url,
    genres: anime.genres,
    facts: getAniListDiscoverFacts(anime),
    credits: [],
    links,
    relatedGroups: relatedGroups.filter((group) => group.shows.length > 0),
  };
};
