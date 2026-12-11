import type { CinemetaType } from '@/enums/discover/CinemetaType';
import type { ApiQueryParams } from '@/interfaces/api/requests/ApiQueryParams';
import { CinemetaCatalog } from './CinemetaCatalog';
import { getCinemetaCatalog } from './getCinemetaCatalog';

/**
 * Turns a discover search's query into the backend's `cinemeta-metas` query: the sort becomes the catalog, and the
 * type is added. The year catalog takes no genre, so the genre is left out there.
 * @param query - The search's query, with its sort, filters and page.
 * @param type - Whether the tab lists series or movies.
 * @returns The backend query.
 */
export const getCinemetaMetaQuery = (query: ApiQueryParams, type: CinemetaType): ApiQueryParams => {
  const { genre, ...filter } = query.filter ?? {};
  const searchTerm = typeof filter.search === 'string' ? filter.search : '';
  const catalog = getCinemetaCatalog(searchTerm, query.sort ?? CinemetaCatalog.Top);

  return {
    filter: {
      ...filter,
      ...(genre !== undefined && catalog !== CinemetaCatalog.Year && { genre }),
      type,
      catalog,
    },
    page: query.page,
  };
};
