import { afterEach, describe, expect, it, vi } from 'vitest';

import { AppLocale } from '@/enums/locale/AppLocale';

import { getStoredLocale } from '../getStoredLocale';
import { LOCALE_STORAGE_KEY } from '../localeStorageKey';

describe('getStoredLocale', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('reads the language the user picked', () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, 'fi');

    expect(getStoredLocale()).toBe(AppLocale.Finnish);
  });

  it('ignores unknown stored values', () => {
    localStorage.setItem(LOCALE_STORAGE_KEY, 'sv');

    expect(getStoredLocale()).toBeNull();
  });

  it('returns null when nothing is stored', () => {
    expect(getStoredLocale()).toBeNull();
  });

  it('returns null when the browser blocks storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(getStoredLocale()).toBeNull();
  });
});
