import { describe, expect, it } from 'vitest';

import { capitalizeFirstLetter } from '../capitalizeFirstLetter';

describe('capitalizeFirstLetter', () => {
  it('writes the first letter in uppercase and keeps the others', () => {
    expect(capitalizeFirstLetter('slice of Life')).toBe('Slice of Life');
  });

  it('keeps an empty text empty', () => {
    expect(capitalizeFirstLetter('')).toBe('');
  });
});
