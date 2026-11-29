import type { Show } from '@/interfaces/api/models/Show';

import { describe, expect, it } from 'vitest';

import { getStorageSliceLabel } from '../getStorageSliceLabel';

/** Returns the key, so the tests see which text the label asks for. */
const t = (key: string): string => key;

describe('getStorageSliceLabel', () => {
  it("names a show's slice by the show's primary title", () => {
    const show = { titles: [{ title: 'Other' }, { title: 'Primary', is_primary: true }] } as Show;

    expect(getStorageSliceLabel({ kind: 'show', bytes: 1, show }, t)).toBe('Primary');
  });

  it('names a disk part by its translated kind', () => {
    expect(getStorageSliceLabel({ kind: 'free', bytes: 1 }, t)).toBe('dashboard.storageKinds.free');
    expect(getStorageSliceLabel({ kind: 'otherShows', bytes: 1 }, t)).toBe('dashboard.storageKinds.otherShows');
  });
});
