import { describe, expect, it } from 'vitest';
import { getMediaGridStyle } from '../getMediaGridStyle';

describe('getMediaGridStyle', () => {
  it('sizes the grid to its width, with room for a scrollbar', () => {
    expect(getMediaGridStyle(900)).toEqual({ width: '900px', maxWidth: 'calc(100% + 32px)' });
  });
});
