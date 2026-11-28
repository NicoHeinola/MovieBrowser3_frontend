import { describe, expect, it } from 'vitest';

import { nyaaSortOptions } from '../nyaaSortOptions';

describe('nyaaSortOptions', () => {
  const values = nyaaSortOptions.map((option) => option.value);

  it('starts with the biggest first, without duplicates', () => {
    expect(values[0]).toBe('-size');
    expect(values).toEqual([...new Set(values)]);
  });

  it("uses nyaa's own sort values", () => {
    expect(values.every((value) => /^-?(?:id|size|seeders|leechers|downloads|comments)$/.test(value))).toBe(true);
  });
});
