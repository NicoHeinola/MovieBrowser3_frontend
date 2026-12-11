import { CinemetaCatalog } from './CinemetaCatalog';

/**
 * The Cinemeta catalog a search asks for. The sort picks it, but only the top catalog can search.
 * @param searchTerm - The trimmed search term, or an empty string for none.
 * @param sort - The picked sort, which is a catalog.
 * @returns The catalog.
 */
export const getCinemetaCatalog = (searchTerm: string, sort: string): string =>
  searchTerm === '' ? sort : CinemetaCatalog.Top;
