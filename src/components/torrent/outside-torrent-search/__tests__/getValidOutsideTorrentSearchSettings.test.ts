import { describe, expect, it } from 'vitest';

import { getValidOutsideTorrentSearchSettings } from '../getValidOutsideTorrentSearchSettings';
import { nyaaSite } from '../nyaa/nyaaSite';

const defaults = { mirror: nyaaSite.mirrors[0].host, sort: '-size', filters: { category: '1_2', trust: '0' } };

describe('getValidOutsideTorrentSearchSettings', () => {
  it('keeps stored values the site still offers', () => {
    const stored = { mirror: nyaaSite.mirrors[1].host, sort: 'id', filters: { category: '4_0', trust: '2' } };

    expect(getValidOutsideTorrentSearchSettings(stored, nyaaSite)).toEqual(stored);
  });

  it('gives each missing field its default, nested filters too', () => {
    const stored = { mirror: nyaaSite.mirrors[1].host, filters: { category: '0_0' } };

    expect(getValidOutsideTorrentSearchSettings(stored, nyaaSite)).toEqual({
      mirror: nyaaSite.mirrors[1].host,
      sort: '-size',
      filters: { category: '0_0', trust: '0' },
    });
  });

  it('replaces values that are no longer offered or have another shape, and drops unknown filters', () => {
    const stored = { mirror: 'nyaa.gone', sort: '-title', filters: { category: '9_9', trust: 2, old: 'x' } };

    expect(getValidOutsideTorrentSearchSettings(stored, nyaaSite)).toEqual(defaults);
  });

  it('starts over from the defaults for something that is not settings at all', () => {
    expect(getValidOutsideTorrentSearchSettings('broken', nyaaSite)).toEqual(defaults);
    expect(getValidOutsideTorrentSearchSettings(null, nyaaSite)).toEqual(defaults);
    expect(getValidOutsideTorrentSearchSettings({ filters: 'broken' }, nyaaSite)).toEqual(defaults);
  });
});
