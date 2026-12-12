import { describe, expect, it } from 'vitest';
import { getAniListDiscoverFacts } from '../getAniListDiscoverFacts';
import { ANILIST_ANIME_DETAILS } from './aniListAnimeDetailsFixture';

describe('getAniListDiscoverFacts', () => {
  it('lists every fact AniList knows, in drawer order', () => {
    expect(getAniListDiscoverFacts(ANILIST_ANIME_DETAILS)).toEqual([
      { labelKey: 'discover.facts.format', textKey: 'discover.anilist.formats.tv' },
      { labelKey: 'discover.facts.status', textKey: 'discover.anilist.statuses.finished' },
      { labelKey: 'discover.facts.season', textKey: 'discover.anilist.seasons.spring', params: { year: 2013 } },
      { labelKey: 'discover.facts.episodes', text: '25' },
      { labelKey: 'discover.facts.episodeLength', textKey: 'discover.facts.minutes', params: { minutes: 24 } },
      { labelKey: 'discover.facts.score', text: '85/100' },
      { labelKey: 'discover.facts.studios', text: 'WIT STUDIO' },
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

    expect(getAniListDiscoverFacts(anime)).toEqual([{ labelKey: 'discover.facts.year', text: '2013' }]);
  });
});
