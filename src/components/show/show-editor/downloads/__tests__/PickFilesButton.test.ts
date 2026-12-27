import type { ShowEntryFormData } from '../../entries/ShowEntryFormData';
import type { DownloadFilePickerSource } from '../downloadFilePickerDialogProps';
import type { VueWrapper } from '@vue/test-utils';
import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createVuetify } from 'vuetify';

import { ShowEntryType } from '@/enums/show/ShowEntryType';
import { i18n } from '@/plugins/i18n';
import PickFilesButton from '../PickFilesButton.vue';

// jsdom lacks both, which the menu needs to place itself
vi.stubGlobal('visualViewport', new EventTarget());
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  },
);

const showDialog = vi.fn();
const wrappers: VueWrapper[] = [];

vi.mock('@/composables/common/dialog/useDialog', () => ({ useDialog: () => ({ showDialog }) }));
vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({
  useCommonSnackbar: () => ({ showSuccessSnackbar: vi.fn() }),
}));

const files = [
  { index: 3, path: 'Frieren/Frieren - 01.mkv', size_bytes: 1 },
  { index: 5, path: 'Frieren/Frieren - 02.mkv', size_bytes: 1 },
];
const source = { download: { id: 7 }, availableFiles: files } as unknown as DownloadFilePickerSource;

/**
 * Builds a season with one episode.
 * @param name - Its name.
 * @returns The season.
 */
const createEntry = (name: string): ShowEntryFormData => ({
  type: ShowEntryType.Season,
  name,
  sort_order: 0,
  episodes: [{ name: 'Special', sequence_number: 0 }],
});

/**
 * Renders the button.
 * @param entries - The show's seasons.
 * @param pickSource - The torrent.
 * @returns The wrapper.
 */
const mountButton = (entries: ShowEntryFormData[], pickSource: DownloadFilePickerSource = source) => {
  const wrapper = mount(PickFilesButton, {
    attachTo: document.body,
    props: { entries, source: pickSource },
    global: { plugins: [createVuetify(), i18n] },
  });
  wrappers.push(wrapper);

  return wrapper;
};

describe('PickFilesButton', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    showDialog.mockResolvedValue({ download: source.download, files });
  });

  afterEach(() => {
    for (const wrapper of wrappers.splice(0)) {
      wrapper.unmount();
    }
    document.body.innerHTML = '';
  });

  it('adds the picked files after the episodes of the only season', async () => {
    const season = createEntry('Season 1');

    await mountButton([season]).find('button').trigger('click');
    await flushPromises();

    expect(showDialog).toHaveBeenCalledWith(
      expect.objectContaining({ props: { sources: [source], targetName: 'Season 1' } }),
    );
    expect(season.episodes?.map((episode) => [episode.sequence_number, episode.download?.file_index])).toEqual([
      [0, undefined],
      [1, 3],
      [2, 5],
    ]);
  });

  it('asks which season takes the files when there are several', async () => {
    const seasons = [createEntry('Season 1'), createEntry('Season 2')];

    const wrapper = mountButton(seasons);
    // Vuetify connects the menu to its button a tick after they render
    await flushPromises();
    await wrapper.find('button').trigger('click');
    await flushPromises();
    expect(showDialog).not.toHaveBeenCalled();

    const items = [...document.querySelectorAll<HTMLElement>('.v-list-item')];
    items.find((item) => item.textContent?.includes('Season 2'))?.click();
    await flushPromises();

    expect(seasons.map((season) => season.episodes?.length)).toEqual([1, 3]);
  });

  it('adds nothing when the user cancels, and is off without files to pick', async () => {
    showDialog.mockResolvedValue(undefined);
    const season = createEntry('Season 1');

    await mountButton([season]).find('button').trigger('click');
    await flushPromises();
    expect(season.episodes).toHaveLength(1);

    const emptyButton = mountButton([season], { ...source, availableFiles: [] }).find('button');
    expect(emptyButton.attributes('disabled')).toBeDefined();
  });
});
