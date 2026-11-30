import type { SharedMenuState } from '../useSharedMenu';

import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h } from 'vue';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';

import SharedMenu from '../SharedMenu.vue';
import { useSharedMenu } from '../useSharedMenu';

// The menu places itself with these, which jsdom lacks.
vi.stubGlobal('visualViewport', { width: 1920, height: 1080, addEventListener: vi.fn(), removeEventListener: vi.fn() });
vi.stubGlobal(
  'ResizeObserver',
  class {
    observe = vi.fn();
    unobserve = vi.fn();
    disconnect = vi.fn();
  },
);

const vuetify = createVuetify({ components, directives });

/**
 * Clicks an element the way a mouse does. Vuetify decides "outside" from the mousedown and the click.
 * @param element - The element to click.
 * @returns Nothing.
 */
const click = (element: Element): void => {
  element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
  element.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
  element.dispatchEvent(new MouseEvent('click', { bubbles: true }));
};

/**
 * Lets Vuetify's delayed work run: it closes a menu in timeouts after an outside click.
 * @returns Nothing.
 */
const settle = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(500);
  await flushPromises();
};

/**
 * Mounts two row buttons that share one menu.
 * @returns The menu's state and the two buttons.
 */
const mountRows = () => {
  let menu: SharedMenuState<string> | undefined;

  const rows = defineComponent({
    setup: () => {
      const rowMenu = useSharedMenu<string>();
      menu = rowMenu;

      return () =>
        h('div', [
          h('button', { id: 'first', onClick: (event: MouseEvent) => rowMenu.toggle(event, 'first') }),
          h('button', { id: 'second', onClick: (event: MouseEvent) => rowMenu.toggle(event, 'second') }),
          h(SharedMenu<string>, { menu: rowMenu }, { default: ({ item }: { item: string }) => h('div', item) }),
        ]);
    },
  });

  const wrapper = mount(rows, { attachTo: document.body, global: { plugins: [vuetify] } });

  if (!menu) {
    throw new Error('The rows did not mount.');
  }

  return {
    menu,
    wrapper,
    firstButton: wrapper.get('#first').element,
    secondButton: wrapper.get('#second').element,
  };
};

describe('SharedMenu', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('moves to another row and stays open', async () => {
    const { menu, firstButton, secondButton } = mountRows();

    click(firstButton);
    await settle();
    click(secondButton);
    await settle();

    expect(menu.isShown.value).toBe(true);
    expect(menu.item.value).toBe('second');
  });

  it('closes on a click elsewhere', async () => {
    const { menu, firstButton } = mountRows();

    click(firstButton);
    await settle();
    click(document.body);
    await settle();

    expect(menu.isShown.value).toBe(false);
  });

  it('closes on a second click on the same button', async () => {
    const { menu, firstButton } = mountRows();

    click(firstButton);
    await settle();
    click(firstButton);
    await settle();

    expect(menu.isShown.value).toBe(false);
  });
});
