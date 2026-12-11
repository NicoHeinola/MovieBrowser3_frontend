import { describe, expect, it } from 'vitest';
import { i18n } from '@/plugins/i18n';
import { CINEMETA_CATALOG_ROWS } from '../cinemetaCatalogRows';

describe('CINEMETA_CATALOG_ROWS', () => {
  it('lists each catalog once, each with a heading of its own', () => {
    const catalogs = CINEMETA_CATALOG_ROWS.map((row) => row.catalog);

    const titleKeys = CINEMETA_CATALOG_ROWS.map((row) => row.titleKey);

    expect(new Set(catalogs).size).toBe(catalogs.length);
    expect(new Set(titleKeys).size).toBe(titleKeys.length);
  });

  it('has its texts in every language', () => {
    for (const row of CINEMETA_CATALOG_ROWS) {
      for (const locale of ['en', 'fi']) {
        expect(i18n.global.te(row.titleKey, locale)).toBe(true);
        expect(i18n.global.te(row.subtitleKey, locale)).toBe(true);
      }
    }
  });
});
