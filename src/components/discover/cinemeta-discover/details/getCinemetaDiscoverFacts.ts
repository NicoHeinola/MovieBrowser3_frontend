import type { CinemetaMetaDetails } from '@/interfaces/api/models/CinemetaMetaDetails';
import type { DiscoverFact } from '@/interfaces/discover/DiscoverDetails';

/**
 * The facts of a Cinemeta movie or series for the discover drawer, leaving out the ones Cinemeta doesn't know. Texts
 * Cinemeta writes itself, such as the runtime and the awards, stay in its words. The credits come last, each on a full
 * row.
 * @param meta - The movie or series with its details.
 * @returns The facts, in drawer order.
 */
export const getCinemetaDiscoverFacts = (meta: CinemetaMetaDetails): DiscoverFact[] => {
  const facts: DiscoverFact[] = [];

  if (meta.release_info) {
    facts.push({ labelKey: 'discover.facts.released', text: meta.release_info });
  }

  if (meta.status) {
    facts.push({ labelKey: 'discover.facts.status', text: meta.status });
  }

  if (meta.season_count !== null && meta.episode_count !== null) {
    facts.push(
      { labelKey: 'discover.facts.seasons', text: String(meta.season_count) },
      { labelKey: 'discover.facts.episodes', text: String(meta.episode_count) },
    );
  }

  if (meta.runtime) {
    facts.push({ labelKey: 'discover.facts.runtime', text: meta.runtime });
  }

  if (meta.imdb_rating) {
    facts.push({ labelKey: 'discover.facts.imdbRating', text: `${meta.imdb_rating}/10` });
  }

  if (meta.country) {
    facts.push({ labelKey: 'discover.facts.country', text: meta.country });
  }

  if (meta.awards) {
    facts.push({ labelKey: 'discover.facts.awards', text: meta.awards, isWide: true });
  }

  const credits = [
    { labelKey: 'discover.facts.cast', names: meta.cast },
    { labelKey: 'discover.facts.directors', names: meta.directors },
    { labelKey: 'discover.facts.writers', names: meta.writers },
  ];

  for (const credit of credits) {
    if (credit.names.length > 0) {
      facts.push({ labelKey: credit.labelKey, text: credit.names.join(', '), isWide: true });
    }
  }

  return facts;
};
