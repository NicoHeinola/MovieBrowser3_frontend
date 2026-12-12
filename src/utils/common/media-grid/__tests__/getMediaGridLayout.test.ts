import { describe, expect, it } from 'vitest';

import { getMediaGridLayout } from '../getMediaGridLayout';

describe('getMediaGridLayout', () => {
  it.each([
    { name: '1440p browser window', availableWidth: 2464, availableHeight: 1026, pageSize: 32, width: 2464 },
    { name: '1440p full screen', availableWidth: 2464, availableHeight: 1215, pageSize: 40, width: 2464 },
    { name: '1080p browser window', availableWidth: 1824, availableHeight: 668, pageSize: 15, width: 1528 },
    { name: '4K browser window', availableWidth: 3744, availableHeight: 1746, pageSize: 96, width: 3712 },
    { name: 'laptop browser window', availableWidth: 1270, availableHeight: 400, pageSize: 8, width: 1216 },
  ])('fits whole rows and columns in a $name', ({ availableWidth, availableHeight, pageSize, width }) => {
    expect(getMediaGridLayout(availableWidth, availableHeight)).toEqual({ pageSize, width });
  });

  it('keeps one column and two rows in a space smaller than a card', () => {
    expect(getMediaGridLayout(224, 0)).toEqual({ pageSize: 2, width: 280 });
  });
});
