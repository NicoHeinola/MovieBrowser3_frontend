import { describe, expect, it } from 'vitest';

import { userSortOptions } from '../userSortOptions';

describe('userSortOptions', () => {
  it('offers every sort once', () => {
    const values = userSortOptions.map((option) => option.value);

    expect(values).toEqual([...new Set(values)]);
  });
});
