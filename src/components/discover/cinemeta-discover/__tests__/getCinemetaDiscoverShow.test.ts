import type { CinemetaMeta } from '@/interfaces/api/models/CinemetaMeta';

import { describe, expect, it } from 'vitest';
import { CinemetaType } from '@/enums/discover/CinemetaType';
import { getCinemetaDiscoverShow } from '../getCinemetaDiscoverShow';

const meta: CinemetaMeta = {
  id: 'tt31038430',
  type: CinemetaType.Series,
  name: 'The Hunting Wives',
  description: 'East Texas.',
  poster_url: 'https://images.metahub.space/poster/small/tt31038430/img',
  background_url: 'https://images.metahub.space/background/medium/tt31038430/img',
  logo_url: null,
  trailer_url: 'https://www.youtube.com/watch?v=uZvZfqiAhdQ',
  genres: ['Drama'],
  imdb_rating: '6.8',
  release_info: '2025–',
  template_url: 'https://www.imdb.com/title/tt31038430/',
  show_id: null,
};

describe('getCinemetaDiscoverShow', () => {
  it('uses the poster', () => {
    expect(getCinemetaDiscoverShow(meta)).toEqual({
      key: 'cinemeta-tt31038430',
      sourceId: 'tt31038430',
      name: 'The Hunting Wives',
      posterUrl: 'https://images.metahub.space/poster/small/tt31038430/img',
      trailerUrl: 'https://www.youtube.com/watch?v=uZvZfqiAhdQ',
      templateUrl: 'https://www.imdb.com/title/tt31038430/',
      showId: null,
      torrentSite: 'piratebay',
    });
  });

  it('keeps the library show of a movie or series in the library', () => {
    expect(getCinemetaDiscoverShow({ ...meta, show_id: 4 }).showId).toBe(4);
  });
});
