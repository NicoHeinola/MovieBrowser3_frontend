import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AnimeSearchSource } from '@/enums/anime/AnimeSearchSource';
import { aniListAnimeService } from '@/services/discover/aniListAnimeService';
import { malAnimeService } from '@/services/mal/malAnimeService';
import { useAnimeSearch } from '../useAnimeSearch';

vi.mock('@/services/discover/aniListAnimeService', () => ({ aniListAnimeService: { list: vi.fn() } }));
vi.mock('@/services/mal/malAnimeService', () => ({ malAnimeService: { list: vi.fn() } }));

// A text shows its key and values, so a test sees which one was used
vi.mock('vue-i18n', () => ({
  useI18n: () => ({ t: (key: string, named: object) => `${key} ${Object.values(named).join(',')}` }),
}));

describe('useAnimeSearch', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('asks AniList for the best matches of at most 100 characters', async () => {
    vi.mocked(aniListAnimeService.list).mockResolvedValue({
      data: [
        {
          id: 1,
          title: 'Spy',
          template_url: 'https://anilist.co/anime/1',
          cover_url: null,
          season_year: 2022,
          episodes: null,
          average_score: 84,
        },
      ],
    } as never);

    await expect(useAnimeSearch(AnimeSearchSource.AniList).searchAnime('a'.repeat(120))).resolves.toEqual([
      { id: 1, title: 'Spy', url: 'https://anilist.co/anime/1', imageUrl: null, details: '2022, anilist.score 84' },
    ]);
    expect(aniListAnimeService.list).toHaveBeenCalledWith({
      sort: 'relevance',
      filter: { search: 'a'.repeat(100) },
      page: { number: 1 },
    });
  });

  it('leaves out what MyAnimeList does not know', async () => {
    vi.mocked(malAnimeService.list).mockResolvedValue({
      data: [
        {
          id: 2,
          title: 'Spy',
          url: 'https://myanimelist.net/anime/2',
          image_url: null,
          media_type: 'TV',
          start_year: null,
          status: '',
          score: '8.40',
        },
      ],
    } as never);

    await expect(useAnimeSearch(AnimeSearchSource.Mal).searchAnime('spy')).resolves.toEqual([
      { id: 2, title: 'Spy', url: 'https://myanimelist.net/anime/2', imageUrl: null, details: 'TV, mal.score 8.40' },
    ]);
  });
});
