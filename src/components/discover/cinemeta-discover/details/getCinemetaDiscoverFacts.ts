import type { CinemetaMetaDetails } from '@/interfaces/api/models/CinemetaMetaDetails';
import type { DiscoverFact } from '@/interfaces/discover/DiscoverDetails';

/**
 * The facts of a Cinemeta movie or series for the discover drawer, leaving out the ones Cinemeta doesn't know. Texts
 * Cinemeta writes itself, such as the runtime and the awards, stay in its words.
 * @param meta - The movie or series with its details.
 * @returns The facts, in drawer order.
 */
export const getCinemetaDiscoverFacts = (meta: CinemetaMetaDetails): DiscoverFact[] => {
  const facts: DiscoverFact[] = [];

  if (meta.release_info) {
    facts.push({ icon: 'mdi-calendar', text: meta.release_info });
  }

  if (meta.status) {
    facts.push({ icon: 'mdi-broadcast', text: meta.status });
  }

  if (meta.season_count !== null && meta.episode_count !== null) {
    const seasons = { count: meta.season_count };
    const episodes = { count: meta.episode_count };

    facts.push(
      { icon: 'mdi-filmstrip', textKey: 'discover.facts.seasons', params: seasons },
      { icon: 'mdi-filmstrip-box-multiple', textKey: 'discover.facts.episodes', params: episodes },
    );
  }

  if (meta.runtime) {
    facts.push({ icon: 'mdi-clock-outline', text: meta.runtime });
  }

  if (meta.imdb_rating) {
    facts.push({ icon: 'mdi-star', textKey: 'discover.facts.imdbRating', params: { rating: meta.imdb_rating } });
  }

  if (meta.country) {
    facts.push({ icon: 'mdi-earth', text: meta.country });
  }

  if (meta.awards) {
    facts.push({ icon: 'mdi-trophy', text: meta.awards });
  }

  return facts;
};
