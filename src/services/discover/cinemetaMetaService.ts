import type { CinemetaType } from '@/enums/discover/CinemetaType';
import type { CinemetaMeta } from '@/interfaces/api/models/CinemetaMeta';
import type { CinemetaMetaDetails } from '@/interfaces/api/models/CinemetaMetaDetails';
import type { ApiQueryParams } from '@/interfaces/api/requests/ApiQueryParams';
import type { UncountedPaginatedResponse } from '@/interfaces/api/responses/UncountedPaginatedResponse';

import { apiClient } from '@/plugins/api/apiClient';

/**
 * Lists the movies or series of a Cinemeta catalog through the backend. Cinemeta sets the page size, so `page.size` is
 * ignored.
 * @param query - `filter.type` (`series` or `movie`), `filter.catalog` (such as `top`), `filter.search` (top catalog
 *   only), `filter.genre` (not for the year catalog) and `page.number`.
 * @returns One page of movies or series.
 */
const list = async (query: ApiQueryParams): Promise<UncountedPaginatedResponse<CinemetaMeta>> => {
  const response = await apiClient.get<UncountedPaginatedResponse<CinemetaMeta>>('cinemeta-metas', {
    params: query,
  });

  return response.data;
};

/**
 * Gets one Cinemeta movie or series with its cast, crew and titles like it through the backend.
 * @param type - Whether it is a series or a movie: Cinemeta needs to know.
 * @param id - The IMDb id, such as `tt0903747`.
 * @returns The movie or series.
 */
const get = async (type: CinemetaType, id: string): Promise<CinemetaMetaDetails> => {
  const response = await apiClient.get<CinemetaMetaDetails>(`cinemeta-metas/${id}`, { params: { type } });

  return response.data;
};

export const cinemetaMetaService = {
  list,
  get,
};
