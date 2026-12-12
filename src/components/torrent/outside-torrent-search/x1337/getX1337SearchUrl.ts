/**
 * Builds the address of a search on a 1337x mirror. 1337x keeps the search in the path. A search term goes in a
 * sorted search, in one category or all. Without a term, 1337x can only list a category, unsorted, so an empty
 * search opens the category's list, or the home page for every category.
 * @param mirrorUrl - The mirror to search on, such as `https://1337x.to`.
 * @param term - The trimmed search term, or an empty string for none.
 * @param filters - The picked `category`, as 1337x names it in its addresses, or `all`.
 * @param sort - 1337x sort field, with a leading `-` for descending, such as `-seeders`.
 * @returns The search address.
 */
export const getX1337SearchUrl = (
  mirrorUrl: string,
  term: string,
  filters: Record<string, string>,
  sort: string,
): string => {
  const category = filters.category && filters.category !== 'all' ? encodeURIComponent(filters.category) : null;

  if (!term) {
    return category ? `${mirrorUrl}/cat/${category}/1/` : `${mirrorUrl}/`;
  }

  const query = encodeURIComponent(term);
  const order = `${sort.replace(/^-/, '')}/${sort.startsWith('-') ? 'desc' : 'asc'}`;

  return category
    ? `${mirrorUrl}/sort-category-search/${query}/${category}/${order}/1/`
    : `${mirrorUrl}/sort-search/${query}/${order}/1/`;
};
