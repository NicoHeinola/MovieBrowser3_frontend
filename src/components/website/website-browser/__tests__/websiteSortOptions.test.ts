import { describe, expect, it } from 'vitest';

import { websiteSortOptions } from '../websiteSortOptions';

describe('websiteSortOptions', () => {
  it('offers every sort once', () => {
    const values = websiteSortOptions.map((option) => option.value);

    expect(values).toEqual([...new Set(values)]);
  });
});
