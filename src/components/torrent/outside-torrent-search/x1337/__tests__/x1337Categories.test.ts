import { describe, expect, it } from 'vitest';

import { x1337Categories } from '../x1337Categories';

describe('x1337Categories', () => {
  const values = x1337Categories.map((category) => category.value);

  it('starts with every category, without duplicates', () => {
    expect(values[0]).toBe('all');
    expect(values).toEqual([...new Set(values)]);
  });

  it("uses 1337x's own category names", () => {
    expect(values.filter((value) => value !== 'all')).toEqual(['Movies', 'TV', 'Anime', 'Documentaries']);
  });
});
