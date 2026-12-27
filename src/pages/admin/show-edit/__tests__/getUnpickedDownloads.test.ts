import type { Download } from '@/interfaces/api/models/Download';
import { describe, expect, it } from 'vitest';

import { DownloadStatus } from '@/enums/download/DownloadStatus';
import { getUnpickedDownloads } from '../getUnpickedDownloads';

describe('getUnpickedDownloads', () => {
  it('returns the downloads that neither the draft nor another show picks files from', () => {
    const picked = { id: 1, show: null, status: DownloadStatus.WaitingForFiles } as Download;
    const unpicked = { id: 2, show: null, status: DownloadStatus.WaitingForFiles } as Download;
    const otherShows = { id: 3, show: { id: 9 }, status: DownloadStatus.Downloading } as Download;
    const completed = { id: 4, show: null, status: DownloadStatus.Completed } as Download;
    const entries = [{}, { episodes: [{}, { download: { id: 1, file_index: 0, path: 'a.mkv' } }] }];

    expect(getUnpickedDownloads([picked, unpicked, otherShows, completed], entries)).toEqual([unpicked]);
  });
});
