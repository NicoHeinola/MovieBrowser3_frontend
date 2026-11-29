import { describe, expect, it } from 'vitest';

import { compareNamesNaturally } from '../compareNamesNaturally';

describe('compareNamesNaturally', () => {
  it('orders numbers by their value', () => {
    expect(['Episode 10', 'Episode 2', 'Episode 1'].toSorted(compareNamesNaturally)).toEqual([
      'Episode 1',
      'Episode 2',
      'Episode 10',
    ]);
  });

  it('ignores case', () => {
    expect(compareNamesNaturally('episode', 'Episode')).toBe(0);
  });
});
