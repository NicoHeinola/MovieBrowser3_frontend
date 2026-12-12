import { describe, expect, it } from 'vitest';

import { nyaaTrustFilters } from '../nyaaTrustFilters';

describe('nyaaTrustFilters', () => {
  const values = nyaaTrustFilters.map((filter) => filter.value);

  it('starts with no trust filter, without duplicates', () => {
    expect(values[0]).toBe('0');
    expect(values).toEqual([...new Set(values)]);
  });
});
