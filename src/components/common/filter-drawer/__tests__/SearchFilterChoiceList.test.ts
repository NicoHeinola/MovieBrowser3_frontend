import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';
import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { computed } from 'vue';
import { createI18n } from 'vue-i18n';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';

import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import SearchFilterChoiceList from '../SearchFilterChoiceList.vue';

/** A genre filter without an option for "every genre". */
const definition = {
  key: 'genre',
  type: SearchFilterType.Choice,
  param: 'genre',
  title: 'genre',
  api: 'genre',
  emptyValue: 'all',
  list: { placeholder: 'anyGenre' },
  useOptions: () => ({
    options: computed(() => [
      { value: 'drama', text: 'Drama' },
      { value: 'comedy', text: 'Comedy' },
    ]),
  }),
} satisfies Extract<SearchFilterDefinition, { type: SearchFilterType.Choice }>;

/**
 * Mounts the filter with a value.
 * @param modelValue - The picked value.
 * @returns The mounted filter and its field.
 */
const mountList = (modelValue: string) => {
  const wrapper = mount(SearchFilterChoiceList, {
    props: { definition, modelValue },
    global: { plugins: [createVuetify({ components }), createI18n({ legacy: false, missingWarn: false })] },
  });

  return { wrapper, field: wrapper.findComponent(components.VAutocomplete) };
};

describe('SearchFilterChoiceList', () => {
  it('shows the picked option, and an empty field for the empty value', () => {
    expect(mountList('drama').field.props('modelValue')).toBe('drama');
    expect(mountList('all').field.props('modelValue')).toBeNull();
  });

  it('picks a clicked option', () => {
    const { wrapper, field } = mountList('drama');

    field.vm.$emit('update:modelValue', 'comedy');

    expect(wrapper.emitted('update:modelValue')).toEqual([['comedy']]);
  });

  it('keeps the filter while the text is erased, until the user leaves the field', async () => {
    const { wrapper } = mountList('drama');
    const input = wrapper.find('input[type="text"]');

    await input.trigger('focus');
    await input.setValue('');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    await input.trigger('blur');
    expect(wrapper.emitted('update:modelValue')).toEqual([['all']]);
  });

  it('picks the empty value at once when the clear button is clicked', async () => {
    const { wrapper } = mountList('drama');

    await wrapper.find('.v-field__clearable .v-icon').trigger('click');
    await flushPromises();

    expect(wrapper.emitted('update:modelValue')).toEqual([['all']]);
  });

  it('empties the field when the filter is cleared from outside', async () => {
    const { wrapper, field } = mountList('drama');

    await wrapper.setProps({ modelValue: 'all' });

    expect(field.props('modelValue')).toBeNull();
  });

  it('keeps a value it knows, and drops one no option offers', () => {
    expect(mountList('drama').wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(mountList('all').wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(mountList('western').wrapper.emitted('update:modelValue')).toEqual([['all']]);
  });
});
