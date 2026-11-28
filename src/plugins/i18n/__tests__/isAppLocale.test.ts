import { describe, expect, it } from 'vitest';

import { AppLocale } from '@/enums/locale/AppLocale';

import { isAppLocale } from '../isAppLocale';

describe('isAppLocale', () => {
  it('accepts every language the app is translated into', () => {
    for (const locale of Object.values(AppLocale)) {
      expect(isAppLocale(locale)).toBe(true);
    }
  });

  it('rejects other values', () => {
    expect(isAppLocale('sv')).toBe(false);
    expect(isAppLocale(null)).toBe(false);
    expect(isAppLocale(1)).toBe(false);
  });
});
