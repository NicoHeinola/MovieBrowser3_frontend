import type { AniListAnime } from '@/interfaces/api/models/AniListAnime';
import type { UncountedPaginatedResponse } from '@/interfaces/api/responses/UncountedPaginatedResponse';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/plugins/api/apiClient';

import { aniListAnimeService } from '../aniListAnimeService';

vi.mock('@/plugins/api/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

describe('aniListAnimeService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('lists a page of anime with the query as params', async () => {
    const response = {
      data: [],
      links: { prev: null, next: null },
    } as unknown as UncountedPaginatedResponse<AniListAnime>;
    vi.mocked(apiClient.get).mockResolvedValue({ data: response });

    const query = { sort: '-trending', filter: { season: 'fall', season_year: '2026' }, page: { number: 2 } };

    await expect(aniListAnimeService.list(query)).resolves.toBe(response);
    expect(apiClient.get).toHaveBeenCalledWith('anilist-anime', { params: query });
  });
});
