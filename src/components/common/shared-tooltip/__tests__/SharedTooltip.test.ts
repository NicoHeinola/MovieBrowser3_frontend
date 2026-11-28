import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { createVuetify } from 'vuetify';
import { VTooltip } from 'vuetify/components';

import SharedTooltip from '../SharedTooltip.vue';

enableAutoUnmount(afterEach);

/**
 * Mounts the tooltip around two hinted buttons, one with an icon inside, and an element without a hint.
 * @returns The mounted tooltip.
 */
const mountTooltip = () =>
  mount(SharedTooltip, {
    slots: {
      default: `
        <button class="copy" data-hint="Copy"><i class="icon" /></button>
        <button class="open" data-hint="Open" />
        <span class="plain" />
      `,
    },
    global: { plugins: [createVuetify()], stubs: { VTooltip: true } },
  });

describe('SharedTooltip', () => {
  it('mounts one tooltip, however many hinted elements there are', () => {
    const wrapper = mountTooltip();

    expect(wrapper.findAllComponents(VTooltip)).toHaveLength(1);
  });

  it('shows the hint of the hovered element below it', async () => {
    const wrapper = mountTooltip();

    await wrapper.find('.copy .icon').trigger('mouseover');
    const tooltip = wrapper.findComponent(VTooltip);

    expect(tooltip.props('modelValue')).toBe(true);
    expect(tooltip.props('text')).toBe('Copy');
    expect(tooltip.props('target')).toBe(wrapper.find('.copy').element);
    expect(tooltip.props('location')).toBe('bottom');
  });

  it('moves to the next hovered element', async () => {
    const wrapper = mountTooltip();

    await wrapper.find('.copy').trigger('mouseover');
    await wrapper.find('.open').trigger('mouseover');
    const tooltip = wrapper.findComponent(VTooltip);

    expect(tooltip.props('text')).toBe('Open');
    expect(tooltip.props('target')).toBe(wrapper.find('.open').element);
  });

  it('hides on an element without a hint', async () => {
    const wrapper = mountTooltip();

    await wrapper.find('.copy').trigger('mouseover');
    await wrapper.find('.plain').trigger('mouseover');

    expect(wrapper.findComponent(VTooltip).props('modelValue')).toBe(false);
  });

  it('keeps the last hint and place while it fades out', async () => {
    const wrapper = mountTooltip();

    await wrapper.find('.copy').trigger('mouseover');
    await wrapper.find('.plain').trigger('mouseover');
    const tooltip = wrapper.findComponent(VTooltip);

    expect(tooltip.props('text')).toBe('Copy');
    expect(tooltip.props('target')).toBe(wrapper.find('.copy').element);
  });

  it('hides when the pointer leaves the content', async () => {
    const wrapper = mountTooltip();

    await wrapper.find('.copy').trigger('mouseover');
    await wrapper.trigger('mouseleave');

    expect(wrapper.findComponent(VTooltip).props('modelValue')).toBe(false);
  });
});
