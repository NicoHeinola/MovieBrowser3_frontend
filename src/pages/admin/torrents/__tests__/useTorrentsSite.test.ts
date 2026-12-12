import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick, reactive } from 'vue';

import { TorrentSite } from '@/enums/torrent/TorrentSite';
import { useTorrentsSite } from '../useTorrentsSite';

const route = reactive<{ query: Record<string, string | undefined> }>({ query: {} });
const replace = vi.fn();

vi.mock('vue-router', () => ({ useRoute: () => route, useRouter: () => ({ replace }) }));

describe('useTorrentsSite', () => {
  afterEach(() => {
    route.query = {};
    localStorage.clear();
    replace.mockReset();
  });

  it('opens the last picked site without a site in the URL', () => {
    localStorage.setItem('torrentSite', TorrentSite.Nyaa);

    expect(useTorrentsSite().value).toBe(TorrentSite.Nyaa);
  });

  it("opens the URL's site and keeps the last picked one", async () => {
    localStorage.setItem('torrentSite', TorrentSite.Nyaa);
    route.query = { site: TorrentSite.PirateBay };

    expect(useTorrentsSite().value).toBe(TorrentSite.PirateBay);
    await nextTick();
    expect(localStorage.getItem('torrentSite')).toBe(TorrentSite.Nyaa);
  });

  it('ignores an unknown site in the URL', () => {
    localStorage.setItem('torrentSite', TorrentSite.Nyaa);
    route.query = { site: 'somewhere' };

    expect(useTorrentsSite().value).toBe(TorrentSite.Nyaa);
  });

  it('keeps a pick and writes it to the URL', async () => {
    route.query = { site: TorrentSite.PirateBay, q: 'dune' };

    useTorrentsSite().value = TorrentSite.Nyaa;
    await nextTick();

    expect(localStorage.getItem('torrentSite')).toBe(TorrentSite.Nyaa);
    expect(replace).toHaveBeenCalledWith({ query: { site: TorrentSite.Nyaa, q: 'dune' } });
  });
});
