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
    facts.push({ icon: 'mdi-television-classic', textKey: `discover.anilist.formats.${anime.format}` });
  }

  if (anime.status) {
    facts.push({ icon: 'mdi-broadcast', textKey: `discover.anilist.statuses.${anime.status}` });
  }

  // The season is one of its year, so it shows only with one
  if (anime.season && anime.season_year) {
    const season = { year: anime.season_year };
    facts.push({ icon: 'mdi-calendar', textKey: `discover.anilist.seasons.${anime.season}`, params: season });
  } else if (anime.season_year) {
    facts.push({ icon: 'mdi-calendar', text: String(anime.season_year) });
  }

  if (anime.episodes) {
    facts.push({ icon: 'mdi-filmstrip', textKey: 'discover.facts.episodes', params: { count: anime.episodes } });
  }

  if (anime.duration) {
    const duration = { minutes: anime.duration };
    facts.push({ icon: 'mdi-clock-outline', textKey: 'discover.facts.minutesPerEpisode', params: duration });
  }

  if (anime.average_score !== null) {
    facts.push({ icon: 'mdi-star', textKey: 'discover.facts.score', params: { score: anime.average_score } });
  }

  if (anime.studios.length > 0) {
    facts.push({ icon: 'mdi-domain', text: anime.studios.join(', ') });
  }

  return facts;
};
