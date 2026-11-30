import type { Show } from '@/interfaces/api/models/Show';

/**
 * Lists the names of a show's categories, for a subtitle such as in the show search.
 * @param show - The show. A show without loaded tags gives an empty text.
 * @returns The comma-separated category names.
 */
export const getCategoryNames = (show: Pick<Show, 'tags'>): string =>
  (show.tags ?? []).map((tag) => tag.name).join(', ');
