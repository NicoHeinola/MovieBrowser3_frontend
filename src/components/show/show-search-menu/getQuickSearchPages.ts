import type { QuickSearchPage } from './QuickSearchPage';
import type { AdminNavigationLink } from '@/interfaces/common/navigation/AdminNavigationLink';
import type { PageTab } from '@/interfaces/common/navigation/PageTab';

import { getTabParam } from '@/utils/common/route/getTabParam';

/**
 * Lists the pages the navigation's search can open: each tab of a linked page, under the page's name, or the page
 * itself when it has no tabs.
 * @param links - The navigation's links.
 * @param getTabs - Gives a route's tabs, from its `meta.tabs`.
 * @param translate - Translates an i18n key.
 * @returns The pages, in the navigation's order.
 */
export const getQuickSearchPages = (
  links: AdminNavigationLink[],
  getTabs: (routeName: string) => PageTab[],
  translate: (key: string) => string,
): QuickSearchPage[] =>
  links.flatMap((link): QuickSearchPage[] => {
    const tabs = getTabs(link.routeName);
    const label = translate(link.labelKey);

    if (tabs.length === 0) {
      return [{ title: label, icon: link.icon, to: { name: link.routeName } }];
    }

    return tabs.map((tab) => ({
      title: translate(tab.titleKey),
      subtitle: label,
      icon: tab.icon,
      to: { name: link.routeName, params: { tab: getTabParam(tabs, tab.value) } },
    }));
  });
