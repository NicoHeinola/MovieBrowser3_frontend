import { describe, expect, it } from 'vitest';

import { getCategoryNames } from '../getCategoryNames';

describe('getCategoryNames', () => {
  it('joins the category names with commas', () => {
    const tags = [
      { id: 1, name: 'Anime', icon: null },
      { id: 2, name: 'Comedy', icon: 'mdi-emoticon' },
    ];

    expect(getCategoryNames({ tags })).toBe('Anime, Comedy');
  });

  it('gives an empty text for a show without loaded tags', () => {
    expect(getCategoryNames({})).toBe('');
  });
});
