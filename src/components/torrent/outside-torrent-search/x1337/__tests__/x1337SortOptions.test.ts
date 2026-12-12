import { describe, expect, it } from 'vitest';

import { x1337SortOptions } from '../x1337SortOptions';

describe('x1337SortOptions', () => {
  const values = x1337SortOptions.map((option) => option.value);

  it('starts with the most seeders first, without duplicates', () => {
    expect(values[0]).toBe('-seeders');
    expect(values).toEqual([...new Set(values)]);
  });

  it("uses 1337x's own sort fields", () => {
    expect(values.every((value) => /^-?(?:time|size|seeders|leechers)$/.test(value))).toBe(true);
  });
});
