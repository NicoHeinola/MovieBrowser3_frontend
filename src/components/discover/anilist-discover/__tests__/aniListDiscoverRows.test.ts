import { describe, expect, it } from 'vitest';
import { i18n } from '@/plugins/i18n';
import { ANILIST_DISCOVER_ROWS } from '../aniListDiscoverRows';

describe('ANILIST_DISCOVER_ROWS', () => {
  it('has a heading of its own for each row', () => {
    const titleKeys = ANILIST_DISCOVER_ROWS.map((row) => row.titleKey);

    expect(new Set(titleKeys).size).toBe(titleKeys.length);
  });

  it('has its texts in every language', () => {
    for (const row of ANILIST_DISCOVER_ROWS) {
      for (const locale of ['en', 'fi']) {
        expect(i18n.global.te(row.titleKey, locale)).toBe(true);
        expect(i18n.global.te(row.subtitleKey, locale)).toBe(true);
      }
    }
  });
});
