import { describe, expect, it } from 'vitest';
import { getCinemetaDiscoverFacts } from '../getCinemetaDiscoverFacts';
import { CINEMETA_META_DETAILS } from './cinemetaMetaDetailsFixture';

describe('getCinemetaDiscoverFacts', () => {
  it('lists every fact Cinemeta knows, its own texts in its words, and the credits it has last', () => {
    expect(getCinemetaDiscoverFacts(CINEMETA_META_DETAILS)).toEqual([
      { labelKey: 'discover.facts.released', text: '2008–2013' },
      { labelKey: 'discover.facts.status', text: 'Ended' },
      { labelKey: 'discover.facts.seasons', text: '5' },
      { labelKey: 'discover.facts.episodes', text: '62' },
      { labelKey: 'discover.facts.runtime', text: '49 min' },
      { labelKey: 'discover.facts.imdbRating', text: '9.5/10' },
      { labelKey: 'discover.facts.country', text: 'United States' },
      { labelKey: 'discover.facts.awards', text: 'Won 16 Primetime Emmys', isWide: true },
      { labelKey: 'discover.facts.cast', text: 'Bryan Cranston, Aaron Paul', isWide: true },
      { labelKey: 'discover.facts.writers', text: 'Vince Gilligan', isWide: true },
    ]);
  });

  it("leaves out what Cinemeta does not know, such as a movie's seasons or an empty credit", () => {
    const movie = {
      ...CINEMETA_META_DETAILS,
      release_info: '1999',
      status: null,
      season_count: null,
      episode_count: null,
      runtime: null,
      imdb_rating: null,
      country: null,
      awards: null,
      cast: [],
      directors: [],
      writers: [],
    };

    expect(getCinemetaDiscoverFacts(movie)).toEqual([{ labelKey: 'discover.facts.released', text: '1999' }]);
  });
});
