import type { AniListAnimeDetails } from '@/interfaces/api/models/AniListAnimeDetails';
import type { DiscoverFact } from '@/interfaces/discover/DiscoverDetails';

/**
 * The facts of an AniList anime for the discover drawer, leaving out the ones AniList doesn't know.
 * @param anime - The anime with its details.
 * @returns The facts, in drawer order.
 */
export const getAniListDiscoverFacts = (anime: AniListAnimeDetails): DiscoverFact[] => {
  const facts: DiscoverFact[] = [];

  if (anime.format) {
    facts.push({ labelKey: 'discover.facts.format', textKey: `discover.anilist.formats.${anime.format}` });
  }

  if (anime.status) {
    facts.push({ labelKey: 'discover.facts.status', textKey: `discover.anilist.statuses.${anime.status}` });
  }

  // The season is one of its year, so it shows only with one
  if (anime.season && anime.season_year) {
    const seasonKey = `discover.anilist.seasons.${anime.season}`;
    facts.push({ labelKey: 'discover.facts.season', textKey: seasonKey, params: { year: anime.season_year } });
  } else if (anime.season_year) {
    facts.push({ labelKey: 'discover.facts.year', text: String(anime.season_year) });
  }

  if (anime.episodes) {
    facts.push({ labelKey: 'discover.facts.episodes', text: String(anime.episodes) });
  }

  if (anime.duration) {
    const duration = { minutes: anime.duration };
    facts.push({ labelKey: 'discover.facts.episodeLength', textKey: 'discover.facts.minutes', params: duration });
  }

  if (anime.average_score !== null) {
    facts.push({ labelKey: 'discover.facts.score', text: `${(anime.average_score / 10).toFixed(1)}/10` });
  }

  if (anime.studios.length > 0) {
    facts.push({ labelKey: 'discover.facts.studios', text: anime.studios.join(', ') });
  }

  return facts;
};
