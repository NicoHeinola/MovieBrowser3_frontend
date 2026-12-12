import { describe, expect, it } from 'vitest';
import { getAniListDiscoverFacts } from '../getAniListDiscoverFacts';
import { ANILIST_ANIME_DETAILS } from './aniListAnimeDetailsFixture';

describe('getAniListDiscoverFacts', () => {
  it('lists every fact AniList knows, in drawer order', () => {
    expect(getAniListDiscoverFacts(ANILIST_ANIME_DETAILS)).toEqual([
      { icon: 'mdi-television-classic', textKey: 'discover.anilist.formats.tv' },
      { icon: 'mdi-broadcast', textKey: 'discover.anilist.statuses.finished' },
      { icon: 'mdi-calendar', textKey: 'discover.anilist.seasons.spring', params: { year: 2013 } },
      { icon: 'mdi-filmstrip', textKey: 'discover.facts.episodes', params: { count: 25 } },
      { icon: 'mdi-clock-outline', textKey: 'discover.facts.minutesPerEpisode', params: { minutes: 24 } },
      { icon: 'mdi-star', textKey: 'discover.facts.score', params: { score: 85 } },
      { icon: 'mdi-domain', text: 'WIT STUDIO' },
    ]);
  });

  it('shows the year alone without a season, and leaves out what AniList does not know', () => {
    const anime = {
      ...ANILIST_ANIME_DETAILS,
      format: null,
      status: null,
      season: null,
      episodes: null,
      duration: null,
      average_score: null,
      studios: [],
    };

    expect(getAniListDiscoverFacts(anime)).toEqual([{ icon: 'mdi-calendar', text: '2013' }]);
  });
});
