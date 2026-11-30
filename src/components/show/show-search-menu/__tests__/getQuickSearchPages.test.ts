import { describe, expect, it } from 'vitest';

import { getQuickSearchPages } from '../getQuickSearchPages';

const links = [
  { labelKey: 'nav.Dashboard', routeName: 'admin-dashboard', icon: 'mdi-view-dashboard' },
  { labelKey: 'nav.Settings', routeName: 'admin-settings', icon: 'mdi-cog' },
];

const settingsTabs = [
  { value: 'videos', titleKey: 'settings.videos', icon: 'mdi-filmstrip' },
  { value: 'backups', titleKey: 'settings.backups', icon: 'mdi-database' },
];

describe('getQuickSearchPages', () => {
  const pages = getQuickSearchPages(
    links,
    (routeName) => (routeName === 'admin-settings' ? settingsTabs : []),
    (key) => key.split('.', 2)[1] ?? key,
  );

  it('lists a page without tabs by its own name', () => {
    expect(pages[0]).toEqual({ title: 'Dashboard', icon: 'mdi-view-dashboard', to: { name: 'admin-dashboard' } });
  });

  it('lists each tab under its page, the first tab without a param', () => {
    expect(pages.slice(1)).toEqual([
      {
        title: 'videos',
        subtitle: 'Settings',
        icon: 'mdi-filmstrip',
        to: { name: 'admin-settings', params: { tab: '' } },
      },
      {
        title: 'backups',
        subtitle: 'Settings',
        icon: 'mdi-database',
        to: { name: 'admin-settings', params: { tab: 'backups' } },
      },
    ]);
  });
});
