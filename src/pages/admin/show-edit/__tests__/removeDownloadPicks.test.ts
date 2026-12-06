import type { EntryWithEpisodeDownloads } from '@/components/show/show-editor';
import { describe, expect, it } from 'vitest';

import { removeDownloadPicks } from '../removeDownloadPicks';

describe('removeDownloadPicks', () => {
  it("takes only that download's picks off, and keeps the episodes", () => {
    const entries = [
      { episodes: [{ download: { id: 7 } }, { download: { id: 8 } }] },
      { episodes: [{ download: { id: 7 } }, {}] },
      {},
    ] as unknown as EntryWithEpisodeDownloads[];

    removeDownloadPicks(entries, 7);

    expect(entries).toEqual([
      { episodes: [{ download: null }, { download: { id: 8 } }] },
      { episodes: [{ download: null }, {}] },
      {},
    ]);
  });
});
