import type { Download } from '@/interfaces/api/models/Download';
import { describe, expect, it } from 'vitest';

import { DownloadStatus } from '@/enums/download/DownloadStatus';
import { getUnusedDownloads } from '../getUnusedDownloads';

describe('getUnusedDownloads', () => {
  it("leaves out another show's downloads and completed ones", () => {
    const downloads = [
      { id: 1, show: null, status: DownloadStatus.WaitingForFiles },
      { id: 2, show: { id: 4 }, status: DownloadStatus.Downloading },
      { id: 3, show: null, status: DownloadStatus.Completed },
    ] as unknown as Download[];

    expect(getUnusedDownloads(downloads).map((download) => download.id)).toEqual([1]);
  });
});
