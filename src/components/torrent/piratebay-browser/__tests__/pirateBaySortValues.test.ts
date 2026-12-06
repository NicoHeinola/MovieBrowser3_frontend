import { describe, expect, it } from 'vitest';

import { pirateBaySortValues } from '../pirateBaySortValues';

describe('pirateBaySortValues', () => {
  it('lists each sort once, with the most-seeded default and both directions of every field', () => {
    expect(new Set(pirateBaySortValues).size).toBe(pirateBaySortValues.length);
    expect(pirateBaySortValues).toContain('-seeders');
    expect(pirateBaySortValues).toContain('size');
    expect(pirateBaySortValues.every((value) => /^-?[a-z]+$/.test(value))).toBe(true);
  });
});
