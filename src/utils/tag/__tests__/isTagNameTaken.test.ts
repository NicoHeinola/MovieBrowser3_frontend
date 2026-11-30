import { describe, expect, it } from 'vitest';

import { isTagNameTaken } from '../isTagNameTaken';

const tags = [
  { id: 1, name: 'Trailer' },
  { id: 2, name: 'MyAnimeList' },
];

describe('isTagNameTaken', () => {
  it('finds a name that another tag has, ignoring case and surrounding spaces', () => {
    expect(isTagNameTaken(' trailer ', tags)).toBe(true);
    expect(isTagNameTaken('Wiki', tags)).toBe(false);
  });

  it('lets a renamed tag keep its own name in another case', () => {
    expect(isTagNameTaken('TRAILER', tags, 1)).toBe(false);
    expect(isTagNameTaken('myanimelist', tags, 1)).toBe(true);
  });
});
