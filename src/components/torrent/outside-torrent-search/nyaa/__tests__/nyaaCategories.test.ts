import { describe, expect, it } from 'vitest';

import { nyaaCategories } from '../nyaaCategories';

describe('nyaaCategories', () => {
  const values = nyaaCategories.map((category) => category.value);

  it('starts with English-translated anime and offers every category', () => {
    expect(values[0]).toBe('1_2');
    expect(values).toContain('0_0');
  });

  it("uses nyaa's own value format without duplicates", () => {
    expect(values).toEqual([...new Set(values)]);
    expect(values.every((value) => /^\d_\d$/.test(value))).toBe(true);
  });
});
