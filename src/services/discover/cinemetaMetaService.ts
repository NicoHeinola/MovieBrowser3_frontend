import type { CinemetaMeta } from '@/interfaces/api/models/CinemetaMeta';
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

export const cinemetaMetaService = {
  list,
};
