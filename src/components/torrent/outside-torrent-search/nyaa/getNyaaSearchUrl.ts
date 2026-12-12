/**
 * Builds the address of a search on a nyaa mirror.
 * @param mirrorUrl - The mirror to search on, such as `https://nyaa.si`.
 * @param term - The trimmed search term, or an empty string for none.
 * @param filters - The picked `category` and `trust` values; a missing one searches everything.
 * @param sort - nyaa sort field, with a leading `-` for descending, such as `-size`.
 * @returns The search address.
 */
export const getNyaaSearchUrl = (
  mirrorUrl: string,
  term: string,
  filters: Record<string, string>,
  sort: string,
): string => {
  const query = new URLSearchParams({
    f: filters.trust ?? '0',
    c: filters.category ?? '0_0',
    q: term,
    s: sort.replace(/^-/, ''),
    o: sort.startsWith('-') ? 'desc' : 'asc',
  });

  return `${mirrorUrl}/?${query.toString()}`;
};
