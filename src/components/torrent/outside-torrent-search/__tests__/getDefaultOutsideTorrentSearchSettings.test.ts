import { describe, expect, it } from 'vitest';

import { getDefaultOutsideTorrentSearchSettings } from '../getDefaultOutsideTorrentSearchSettings';
import { nyaaSite } from '../nyaa/nyaaSite';
import { x1337Site } from '../x1337/x1337Site';

describe('getDefaultOutsideTorrentSearchSettings', () => {
  it('starts nyaa on English-translated anime, biggest first, on the first mirror', () => {
    expect(getDefaultOutsideTorrentSearchSettings(nyaaSite)).toEqual({
      mirror: nyaaSite.mirrors[0].host,
      sort: '-size',
      filters: { category: '1_2', trust: '0' },
    });
  });

  it('starts 1337x on every category, most seeders first, on the first mirror', () => {
    expect(getDefaultOutsideTorrentSearchSettings(x1337Site)).toEqual({
      mirror: x1337Site.mirrors[0].host,
      sort: '-seeders',
      filters: { category: 'all' },
    });
  });
});
