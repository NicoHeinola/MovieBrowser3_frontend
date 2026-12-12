import type { AniListAnime } from '@/interfaces/api/models/AniListAnime';
import type { AniListAnimeDetails } from '@/interfaces/api/models/AniListAnimeDetails';

/** A related anime: Attack on Titan Season 2, not in the library. */
const SEASON_2: AniListAnime = {
  id: 20_958,
  mal_id: 25_777,
  title: 'Attack on Titan Season 2',
  description: null,
  cover_url: 'https://s4.anilist.co/cover-2.jpg',
  banner_url: null,
  trailer_url: null,
  genres: ['Action'],
  average_score: 84,
  episodes: 12,
  season_year: 2017,
  template_url: 'https://anilist.co/anime/20958',
  show_id: null,
};

/** Attack on Titan with every detail, a sequel and a recommendation in the library. */
export const ANILIST_ANIME_DETAILS: AniListAnimeDetails = {
  id: 16_498,
  mal_id: 16_498,
  title: 'Attack on Titan',
  description: 'Humans fight titans.',
  cover_url: 'https://s4.anilist.co/cover.jpg',
  banner_url: 'https://s4.anilist.co/banner.jpg',
  trailer_url: 'https://www.youtube.com/watch?v=LHtdKWJdif4',
  genres: ['Action', 'Drama'],
  average_score: 85,
  episodes: 25,
  season_year: 2013,
  template_url: 'https://anilist.co/anime/16498',
  show_id: 4,
  format: 'tv',
  status: 'finished',
  season: 'spring',
  duration: 24,
  studios: ['WIT STUDIO'],
  relations: [{ relation_type: 'sequel', anime: SEASON_2 }],
  recommendations: [{ ...SEASON_2, id: 37_521, title: 'Vinland Saga', show_id: 40 }],
};
