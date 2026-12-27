import type { Tag } from '@/interfaces/api/models/Tag';

import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import { DOMWrapper, enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createI18n } from 'vue-i18n';
import { createVuetify } from 'vuetify';

import { TagType } from '@/enums/tag/TagType';
import en from '@/plugins/i18n/en.json';
import TagAutocomplete from '../TagAutocomplete.vue';

const showDialog = vi.fn();
const list = vi.fn<() => Promise<{ data: Tag[] }>>();

vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({
  useCommonSnackbar: () => ({ showAPIErrorSnackbar: vi.fn() }),
}));
vi.mock('@/composables/common/dialog/useDialog', () => ({ useDialog: () => ({ showDialog }) }));
vi.mock('@/services/tag/tagService', () => ({ tagService: { list: () => list() } }));

enableAutoUnmount(afterEach);

beforeEach(() => {
  vi.clearAllMocks();
  // jsdom lacks the two browser APIs that Vuetify needs to place and fill the open list
  vi.stubGlobal('visualViewport', new EventTarget());
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  );
  list.mockResolvedValue({ data: [{ id: 1, name: 'Drama' }] });
});

/**
 * Mounts a category field and opens its list.
 * @param isCreatable Whether the field can create tags.
 * @returns The mounted field.
 */
const openList = async (isCreatable = true) => {
  const wrapper = mount(TagAutocomplete, {
    attachTo: document.body,
    props: { modelValue: [], type: TagType.Show, multiple: true, isCreatable },
    global: {
      plugins: [
        createVuetify(),
        createI18n({ legacy: false, locale: 'en', messages: { en } }),
        [VueQueryPlugin, { queryClient: new QueryClient() }],
      ],
    },
  });

  await flushPromises();
  await wrapper.find('.v-field').trigger('mousedown');
  await flushPromises();

  return wrapper;
};

/**
 * Finds the add item under the open list.
 * @returns The item, or undefined when the list has none.
 */
const findAddItem = (): DOMWrapper<Element> | undefined => {
  const item = document.querySelector('.v-autocomplete__content footer .v-list-item');

  return item ? new DOMWrapper(item) : undefined;
};

/**
 * Gives the name that the tag dialog was opened with.
 * @returns The name.
 */
const getDialogName = (): string => showDialog.mock.calls[0]![0].props.tag.name;

describe('TagAutocomplete', () => {
  it('shows the add item as soon as the list opens, and opens an empty dialog from it', async () => {
    await openList();

    expect(findAddItem()?.text()).toBe(en.category.add);

    await findAddItem()!.trigger('click');

    expect(getDialogName()).toBe('');
  });

  it('shows the add item when there are no tags', async () => {
    list.mockResolvedValue({ data: [] });

    await openList();

    expect(findAddItem()?.text()).toBe(en.category.add);
  });

  it('creates a typed new name', async () => {
    const wrapper = await openList();

    await wrapper.find('input').setValue('Music');

    expect(findAddItem()?.text()).toBe('Create category “Music”');

    await findAddItem()!.trigger('click');

    expect(getDialogName()).toBe('Music');
  });

  it('opens an empty dialog when the typed name is taken', async () => {
    const wrapper = await openList();

    await wrapper.find('input').setValue('drama');

    expect(findAddItem()?.text()).toBe(en.category.add);

    await findAddItem()!.trigger('click');

    expect(getDialogName()).toBe('');
  });

  it('keeps the dialog closed on Enter without a search text', async () => {
    const wrapper = await openList();

    await wrapper.find('input').trigger('keydown', { key: 'Enter' });
    await flushPromises();

    expect(showDialog).not.toHaveBeenCalled();
  });

  it('has no add item in a field that cannot create', async () => {
    await openList(false);

    expect(document.querySelector('.v-autocomplete__content')).not.toBeNull();
    expect(findAddItem()).toBeUndefined();
  });
});
