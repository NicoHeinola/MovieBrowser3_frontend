import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { computed } from 'vue';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';

import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import SearchFilterChoice from '../SearchFilterChoice.vue';

/** A genre filter without a chip for "every genre". */
const definition = {
  key: 'genre',
  type: SearchFilterType.Choice,
  param: 'genre',
  title: 'genre',
  api: 'genre',
  emptyValue: 'all',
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
 * @returns The mounted filter.
 */
const mountChoice = (modelValue: string) =>
  mount(SearchFilterChoice, {
    props: { definition, modelValue },
    global: { plugins: [createVuetify({ components })] },
  });

describe('SearchFilterChoice', () => {
  it('picks a clicked chip', async () => {
    const wrapper = mountChoice('all');

    await wrapper.findAll('.v-chip')[1]!.trigger('click');

    expect(wrapper.emitted('update:modelValue')).toEqual([['comedy']]);
  });

  it('unpicks the picked chip when it is clicked again', async () => {
    const wrapper = mountChoice('drama');

    await wrapper.findAll('.v-chip')[0]!.trigger('click');

    expect(wrapper.emitted('update:modelValue')).toEqual([['all']]);
  });

  it('keeps the empty value without a chip of its own, and drops a value no chip offers', () => {
    expect(mountChoice('all').emitted('update:modelValue')).toBeUndefined();
    expect(mountChoice('western').emitted('update:modelValue')).toEqual([['all']]);
  });
});
