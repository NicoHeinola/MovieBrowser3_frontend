import type { ShowDraft } from '@/components/show/show-editor';
import { describe, expect, it } from 'vitest';

import { TorrentSite } from '@/enums/torrent/TorrentSite';
import { getShowTorrentSite } from '../getShowTorrentSite';

/**
 * Builds a show whose seasons have links.
 * @param urls - Each season's links.
 * @returns The show.
 */
const createShow = (...urls: string[][]): ShowDraft =>
  ({ entries: urls.map((links) => ({ links: links.map((url) => ({ url })) })) }) as unknown as ShowDraft;

describe('getShowTorrentSite', () => {
  it.each([
    ['https://anilist.co/anime/16498', TorrentSite.NekoBt],
    ['https://myanimelist.net/anime/16498', TorrentSite.NekoBt],
    ['https://nekobt.to/media/s1453', TorrentSite.NekoBt],
    ['https://www.imdb.com/title/tt0903747/', TorrentSite.PirateBay],
  ])('picks the site for %s', (url, site) => {
    expect(getShowTorrentSite(createShow([url]))).toBe(site);
  });

  it('skips links that tell nothing, also half-typed ones, and lets the first known one decide', () => {
    const show = createShow(
      ['https://youtu.be/abc', 'htt'],
      ['https://www.imdb.com/title/tt1', 'https://anilist.co/anime/1'],
    );

    expect(getShowTorrentSite(show)).toBe(TorrentSite.PirateBay);
  });

  it('has no site for a show without known links', () => {
    expect(getShowTorrentSite(createShow(['https://example.com']))).toBeUndefined();
    expect(getShowTorrentSite({})).toBeUndefined();
  });
});
