import type { PirateBayTorrent } from '@/interfaces/api/models/PirateBayTorrent';
import type { ListResponse } from '@/interfaces/api/responses/ListResponse';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { PirateBayKind } from '@/enums/torrent/PirateBayKind';
import { PirateBayUploaderStatus } from '@/enums/torrent/PirateBayUploaderStatus';
import { apiClient } from '@/plugins/api/apiClient';

import { pirateBayTorrentService } from '../pirateBayTorrentService';

vi.mock('@/plugins/api/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

const createTorrent = (overrides: Partial<PirateBayTorrent> = {}): PirateBayTorrent => ({
  id: '82059058',
  title: 'Frieren Beyond Journeys End S01 Season 1 1080p WEBRip Dual Audio 10bits x265-R',
  size_bytes: 6_753_086_437,
  uploaded_at: '2026-02-07T08:02:54.000000Z',
  seeders: 379,
  leechers: 122,
  file_count: 28,
  uploader: 'RaptaGzus',
  uploader_status: PirateBayUploaderStatus.Vip,
  kind: PirateBayKind.Tv,
  imdb_id: 'tt22248376',
  magnet_url: 'magnet:?xt=urn:btih:fd41effc804fb49ae2e25150e0e1ed8b393d6d10',
  torrent_url: null,
  view_url: 'https://thepiratebay.org/description.php?id=82059058',
  media_url: null,
  ...overrides,
});

describe('pirateBayTorrentService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('lists the torrents with the query as params', async () => {
    const response: ListResponse<PirateBayTorrent> = { data: [createTorrent()] };
    vi.mocked(apiClient.get).mockResolvedValue({ data: response });

    const query = { filter: { search: 'frieren', kinds: ['tv'] }, sort: '-seeders' };

    await expect(pirateBayTorrentService.list(query)).resolves.toEqual(response);
    expect(apiClient.get).toHaveBeenCalledWith('piratebay-torrents', { params: query });
  });
});
