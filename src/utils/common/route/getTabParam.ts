import type { PageTab } from '@/interfaces/common/navigation/PageTab';

/**
 * Gives the `:tab` param that opens a page's tab. The first tab is the default and has none, so every tab has one URL.
 * @param tabs - The page's tabs, the default first.
 * @param value - The tab to open.
 * @returns The tab's value, or an empty string for the default tab.
 */
export const getTabParam = (tabs: PageTab[], value: string): string => (value === tabs[0]?.value ? '' : value);
