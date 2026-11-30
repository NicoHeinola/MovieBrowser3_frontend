import type { QuickSearchPage } from './QuickSearchPage';

/** Most pages the menu lists, above the shows. */
const MAX_PAGES = 4;

/**
 * Picks the pages whose name, or the name of the page they belong to, has every word of the term, case aside. So
 * "backups" finds Settings, Backups, and "settings" finds every tab of Settings.
 * @param pages - Every page the search can open.
 * @param term - The typed term, trimmed.
 * @returns The first matching pages, in their given order.
 */
export const filterQuickSearchPages = (pages: QuickSearchPage[], term: string): QuickSearchPage[] => {
  const words = term.toLowerCase().split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return [];
  }

  return pages
    .filter((page) => {
      const name = `${page.title} ${page.subtitle ?? ''}`.toLowerCase();

      return words.every((word) => name.includes(word));
    })
    .slice(0, MAX_PAGES);
};
