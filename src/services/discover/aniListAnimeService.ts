import type { AniListAnime } from '@/interfaces/api/models/AniListAnime';
import type { ApiQueryParams } from '@/interfaces/api/requests/ApiQueryParams';
import type { UncountedPaginatedResponse } from '@/interfaces/api/responses/UncountedPaginatedResponse';

import { apiClient } from '@/plugins/api/apiClient';

/**
 * Lists AniList's anime through the backend. The backend sets the page size, so `page.size` is ignored.
 * @param query - `sort` (such as `-trending`), `filter.search`, `filter.genres`, `filter.exclude_genres`,
 *   `filter.min_start_year`, `filter.max_start_year`, `filter.season`, `filter.season_year` and `page.number`.
 * @returns One page of anime.
 */
const list = async (query: ApiQueryParams): Promise<UncountedPaginatedResponse<AniListAnime>> => {
  const response = await apiClient.get<UncountedPaginatedResponse<AniListAnime>>('anilist-anime', { params: query });

  return response.data;
};

export const aniListAnimeService = {
  list,
};
