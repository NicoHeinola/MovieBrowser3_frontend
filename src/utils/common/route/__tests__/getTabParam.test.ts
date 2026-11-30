import { describe, expect, it } from 'vitest';

import { getTabParam } from '../getTabParam';

const tabs = [
  { value: 'search', titleKey: 'search', icon: 'mdi-magnify' },
  { value: 'downloads', titleKey: 'downloads', icon: 'mdi-download' },
];

describe('getTabParam', () => {
  it('leaves the default tab out of the URL', () => {
    expect(getTabParam(tabs, 'search')).toBe('');
  });

  it('gives any other tab its value', () => {
    expect(getTabParam(tabs, 'downloads')).toBe('downloads');
  });
});
