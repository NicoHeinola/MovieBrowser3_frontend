import { describe, expect, it } from 'vitest';
import { getCinemetaDiscoverFacts } from '../getCinemetaDiscoverFacts';
import { CINEMETA_META_DETAILS } from './cinemetaMetaDetailsFixture';

describe('getCinemetaDiscoverFacts', () => {
  it('lists every fact Cinemeta knows, its own texts in its words', () => {
    expect(getCinemetaDiscoverFacts(CINEMETA_META_DETAILS)).toEqual([
      { icon: 'mdi-calendar', text: '2008–2013' },
      { icon: 'mdi-broadcast', text: 'Ended' },
      { icon: 'mdi-filmstrip', textKey: 'discover.facts.seasons', params: { count: 5 } },
      { icon: 'mdi-filmstrip-box-multiple', textKey: 'discover.facts.episodes', params: { count: 62 } },
      { icon: 'mdi-clock-outline', text: '49 min' },
      { icon: 'mdi-star', textKey: 'discover.facts.imdbRating', params: { rating: '9.5' } },
      { icon: 'mdi-earth', text: 'United States' },
      { icon: 'mdi-trophy', text: 'Won 16 Primetime Emmys' },
    ]);
  });

  it("leaves out what Cinemeta does not know, such as a movie's seasons", () => {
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
    };

    expect(getCinemetaDiscoverFacts(movie)).toEqual([{ icon: 'mdi-calendar', text: '1999' }]);
  });
});
