import type { AniListAnime } from '@/interfaces/api/models/AniListAnime';

import { describe, expect, it } from 'vitest';
import { getAniListDiscoverShow } from '../getAniListDiscoverShow';

const anime: AniListAnime = {
  id: 195_539,
  mal_id: 61_990,
  title: 'Cyberpunk: Edgerunners 2',
  description: 'Night City.',
  cover_url: 'https://s4.anilist.co/cover.png',
  banner_url: 'https://s4.anilist.co/banner.jpg',
  trailer_url: 'https://www.youtube.com/watch?v=AtJMSUpG9GQ',
  genres: ['Action'],
  average_score: 82,
  episodes: 10,
  season_year: 2026,
  template_url: 'https://anilist.co/anime/195539',
  show_id: 12,
};

describe('getAniListDiscoverShow', () => {
  it('uses the cover as the poster', () => {
    expect(getAniListDiscoverShow(anime)).toEqual({
      key: 'anilist-195539',
      sourceId: '195539',
      name: 'Cyberpunk: Edgerunners 2',
      posterUrl: 'https://s4.anilist.co/cover.png',
      trailerUrl: 'https://www.youtube.com/watch?v=AtJMSUpG9GQ',
      templateUrl: 'https://anilist.co/anime/195539',
      showId: 12,
      torrentSite: 'nekobt',
    });
  });

  it('keeps what AniList does not know as null', () => {
    const discoverShow = getAniListDiscoverShow({ ...anime, cover_url: null, trailer_url: null, show_id: null });

    expect([discoverShow.posterUrl, discoverShow.trailerUrl, discoverShow.showId]).toEqual([null, null, null]);
  });
});
