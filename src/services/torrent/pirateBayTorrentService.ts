import type { PirateBayTorrent } from '@/interfaces/api/models/PirateBayTorrent';
import type { ApiQueryParams } from '@/interfaces/api/requests/ApiQueryParams';
import type { ListResponse } from '@/interfaces/api/responses/ListResponse';

import { apiClient } from '@/plugins/api/apiClient';

/**
 * Searches The Pirate Bay through the backend. The site answers with at most 100 torrents and no pages, so `page` is
 * ignored.
 * @param query - `filter.search`, `filter.kinds`, `filter.trusted` and `sort` (such as `-seeders`).
 * @returns The torrents, sorted as asked.
 */
const list = async (query: ApiQueryParams): Promise<ListResponse<PirateBayTorrent>> => {
  const response = await apiClient.get<ListResponse<PirateBayTorrent>>('piratebay-torrents', { params: query });

  return response.data;
};

export const pirateBayTorrentService = {
  list,
};
