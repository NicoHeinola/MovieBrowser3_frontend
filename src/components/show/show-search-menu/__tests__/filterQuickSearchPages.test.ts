import { describe, expect, it } from 'vitest';

import { filterQuickSearchPages } from '../filterQuickSearchPages';

const dashboard = { title: 'Dashboard', icon: 'mdi-view-dashboard', to: '/admin' };
const videos = { title: 'Videos', subtitle: 'Settings', icon: 'mdi-filmstrip', to: '/admin/settings' };
const backups = { title: 'Backups', subtitle: 'Settings', icon: 'mdi-database', to: '/admin/settings/backups' };
const users = { title: 'Users', subtitle: 'Settings', icon: 'mdi-account-group', to: '/admin/settings/users' };
const downloads = { title: 'Downloads', subtitle: 'Torrents', icon: 'mdi-download', to: '/admin/torrents/downloads' };
const pages = [dashboard, videos, backups, users, downloads];

describe('filterQuickSearchPages', () => {
  it('finds a tab by its name, case aside', () => {
    expect(filterQuickSearchPages(pages, 'BACK')).toEqual([backups]);
  });

  it('finds every tab of a page by the page name', () => {
    expect(filterQuickSearchPages(pages, 'settings')).toEqual([videos, backups, users]);
  });

  it('needs every word of the term', () => {
    expect(filterQuickSearchPages(pages, 'settings users')).toEqual([users]);
    expect(filterQuickSearchPages(pages, 'settings downloads')).toEqual([]);
  });

  it('lists no pages without a term', () => {
    expect(filterQuickSearchPages(pages, '')).toEqual([]);
  });

  it('lists at most 4 pages', () => {
    expect(filterQuickSearchPages(pages, 's')).toHaveLength(4);
  });
});
