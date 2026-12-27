import type { TorrentTableRow } from '../TorrentTableRow';
import type { TorrentTarget } from '@/interfaces/torrent/TorrentTarget';
import type { VueWrapper } from '@vue/test-utils';
import { mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { computed, ref } from 'vue';
import { createVuetify } from 'vuetify';

import { i18n } from '@/plugins/i18n';
import TorrentBrowser from '../TorrentBrowser.vue';

const download = vi.fn();
const pickShow = vi.fn();
const wrappers: VueWrapper[] = [];

vi.mock('../download/useTorrentDownload', () => ({
  useTorrentDownload: () => ({
    isCreating: ref<boolean>(false),
    downloadHint: computed<string>(() => 'Add to Frieren'),
    pickShow,
    download,
  }),
}));

vi.mock('@/composables/common/clipboard/useCopyText', () => ({ useCopyText: () => ({ copyText: vi.fn() }) }));

/**
 * Builds a search result.
 * @param id - Its id.
 * @returns The torrent.
 */
const createTorrent = (id: string): TorrentTableRow => ({
  id,
  title: `Torrent ${id}`,
  magnet_url: `magnet:${id}`,
  torrent_url: null,
  media_url: null,
  view_url: 'https://example.com',
  size_bytes: 1,
  seeders: 1,
  leechers: 1,
  uploaded_at: '2026-01-01T00:00:00Z',
});

const torrents = [createTorrent('1'), createTorrent('2')];

/**
 * Renders the browser with two torrents.
 * @param target - Where torrents go straight away, or null.
 * @returns The wrapper, and helpers to find its buttons.
 */
const mountBrowser = (target: TorrentTarget | null) => {
  const wrapper = mount(TorrentBrowser, {
    props: {
      siteName: 'nekoBT',
      siteUrl: 'https://nekobt.to',
      mediaSite: 'nekoBT',
      searchPlaceholder: '',
      target,
      torrents,
      countColumns: [],
      filterDefinitions: [],
      activeFilterCount: 0,
      resultCount: 2,
      isLoading: false,
      search: '',
      filters: {},
      sort: '-size',
    },
    global: {
      plugins: [createVuetify(), i18n],
      stubs: { SearchToolbar: true, SearchFilterDrawer: true },
    },
  } as never) as VueWrapper;
  wrappers.push(wrapper);

  return {
    wrapper,
    getButton: (text: string) => wrapper.findAll('button').find((button) => button.text().includes(text)),
    getRowButtons: () => wrapper.findAll('tbody [data-hint] button.v-btn'),
    getRowHints: () => wrapper.findAll('tbody span[data-hint]').map((element) => element.attributes('data-hint')),
  };
};

describe('TorrentBrowser', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    i18n.global.locale.value = 'en';
  });

  afterEach(() => {
    for (const wrapper of wrappers.splice(0)) {
      wrapper.unmount();
    }
  });

  it("turns the rows' download buttons off while torrents are checked, and adds the checked ones", async () => {
    const { wrapper, getButton, getRowButtons, getRowHints } = mountBrowser({
      name: 'Frieren',
      imageUrl: null,
      add: vi.fn(),
    });

    await getRowButtons()[0]!.trigger('click');
    expect(download).toHaveBeenLastCalledWith([torrents[0]]);
    expect(getRowHints()).toEqual(['Add to Frieren', 'Add to Frieren']);
    expect(getButton('Add to Frieren')?.attributes('disabled')).toBeDefined();

    // A row's checkbox listens to the click, not to its value
    await wrapper.findAll('tbody input[type="checkbox"]')[1]!.trigger('click');
    expect(getRowButtons().every((button) => button.attributes('disabled') !== undefined)).toBe(true);
    expect(getRowHints()[0]).toBe('1 torrent is checked. Clear the selection to use this button.');

    await getButton('Add 1 torrent to Frieren')!.trigger('click');
    expect(download).toHaveBeenLastCalledWith([torrents[1]]);
    await getButton('Another show')!.trigger('click');
    expect(pickShow).toHaveBeenCalledWith([torrents[1]]);

    await getButton('Clear selection')!.trigger('click');
    expect(getRowButtons().every((button) => button.attributes('disabled') === undefined)).toBe(true);
  });

  it('has one button for the checked torrents without a target', async () => {
    const { wrapper, getButton } = mountBrowser(null);

    await wrapper.find<HTMLInputElement>('thead input[type="checkbox"]').setValue(true);

    expect(getButton('Download 2 torrents into a show')).toBeDefined();
    expect(getButton('Another show')).toBeUndefined();
  });
});
