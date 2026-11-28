import { describe, expect, it } from 'vitest';

import { showSortOptions } from '../showSortOptions';

describe('showSortOptions', () => {
  it('offers every sort once', () => {
    const values = showSortOptions.map((option) => option.value);

    expect(values).toEqual([...new Set(values)]);
  });
});
