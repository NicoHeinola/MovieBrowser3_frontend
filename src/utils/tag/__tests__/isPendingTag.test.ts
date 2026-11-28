import { describe, expect, it } from 'vitest';

import { isPendingTag } from '../isPendingTag';

describe('isPendingTag', () => {
  it('treats negative ids as pending', () => {
    expect(isPendingTag({ id: -1 })).toBe(true);
    expect(isPendingTag({ id: 4 })).toBe(false);
  });
});
