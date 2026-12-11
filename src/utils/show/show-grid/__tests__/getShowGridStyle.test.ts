import { describe, expect, it } from 'vitest';
import { getShowGridStyle } from '../getShowGridStyle';

describe('getShowGridStyle', () => {
  it('sizes the grid to its width, with room for a scrollbar', () => {
    expect(getShowGridStyle(900)).toEqual({ width: '900px', maxWidth: 'calc(100% + 32px)' });
  });
});
