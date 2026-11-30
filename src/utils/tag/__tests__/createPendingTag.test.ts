import { describe, expect, it } from 'vitest';

import { createPendingTag } from '../createPendingTag';

describe('createPendingTag', () => {
  it('starts at -1', () => {
    expect(createPendingTag('music', [])).toEqual({ id: -1, name: 'music', icon: null });
  });

  it('counts down from the lowest pending id', () => {
    const pendingTags = [
      { id: -1, name: 'a', icon: null },
      { id: -3, name: 'b', icon: null },
    ];

    expect(createPendingTag('c', pendingTags)).toEqual({ id: -4, name: 'c', icon: null });
  });
});
