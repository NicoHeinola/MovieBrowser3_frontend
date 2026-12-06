import { describe, expect, it } from 'vitest';

import { getTorrentDownloadRequest } from '../getTorrentDownloadRequest';

describe('getTorrentDownloadRequest', () => {
  it('sends the magnet, the .torrent link and the title as the name', () => {
    const torrent = {
      title: '[Group] Show - S01',
      magnet_url: 'magnet:?xt=urn:btih:1',
      torrent_url: 'https://nekobt.to/1.torrent',
      media_url: null,
      size_bytes: 10,
    };

    expect(getTorrentDownloadRequest(torrent)).toEqual({
      magnet_url: 'magnet:?xt=urn:btih:1',
      torrent_url: 'https://nekobt.to/1.torrent',
      name: '[Group] Show - S01',
    });
  });
});
