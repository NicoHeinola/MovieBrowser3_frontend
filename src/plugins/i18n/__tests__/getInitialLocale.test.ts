import { afterEach, describe, expect, it } from 'vitest';

import { AppLocale } from '@/enums/locale/AppLocale';

import { getInitialLocale } from '../getInitialLocale';
import { LOCALE_STORAGE_KEY } from '../localeStorageKey';

describe('getInitialLocale', () => {
  afterEach(() => localStorage.clear());

  it('starts with the language the user picked', () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, 'fi');

    expect(getInitialLocale()).toBe(AppLocale.Finnish);
  });

  it('falls back to a supported language', () => {
    expect(Object.values(AppLocale)).toContain(getInitialLocale());
  });
});
