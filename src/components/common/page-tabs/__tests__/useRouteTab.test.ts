import type { RouteTab, RouteTabOptions } from '../useRouteTab';

import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';

import { useRouteTab } from '../useRouteTab';

/**
 * Opens a URL on a page with three tabs and reads its tab.
 * @param url - The URL to open.
 * @returns The page's tab and the router.
 */
const setup = async (url: string, options: RouteTabOptions = {}) => {
  let routeTab: RouteTab<string> | undefined;

  const page = defineComponent({
    setup: () => {
      routeTab = useRouteTab(options);

      return () => null;
    },
  });

  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      {
        path: '/page/:tab(second|third)?',
        name: 'page',
        component: page,
        meta: {
          tabs: [
            { value: 'first', titleKey: 'first', icon: 'mdi-one' },
            { value: 'second', titleKey: 'second', icon: 'mdi-two' },
            { value: 'third', titleKey: 'third', icon: 'mdi-three' },
          ],
        },
      },
    ],
  });

  await router.push(url);
  mount({ template: '<router-view />' }, { global: { plugins: [router] } });
  await flushPromises();

  if (!routeTab) {
    throw new Error('The page did not mount.');
  }

  return { ...routeTab, router };
};

describe('useRouteTab', () => {
  it('opens the first tab when the URL has none', async () => {
    const { tab, tabs } = await setup('/page');

    expect(tab.value).toBe('first');
    expect(tabs.map((pageTab) => pageTab.value)).toEqual(['first', 'second', 'third']);
  });

  it('opens the tab in the URL', async () => {
    const { tab } = await setup('/page/third');

    expect(tab.value).toBe('third');
  });

  it('writes a picked tab to the URL and keeps the query', async () => {
    const { tab, router } = await setup('/page?q=frieren');

    tab.value = 'second';
    await flushPromises();

    expect(router.currentRoute.value.fullPath).toBe('/page/second?q=frieren');
    expect(tab.value).toBe('second');
  });

  it('drops the query on a switch when asked to', async () => {
    const { tab, router } = await setup('/page?q=frieren&view=grid', { clearsQuery: true });

    tab.value = 'second';
    await flushPromises();

    expect(router.currentRoute.value.fullPath).toBe('/page/second');
  });

  it('leaves the default tab out of the URL', async () => {
    const { tab, router } = await setup('/page/second');

    tab.value = 'first';
    await flushPromises();

    expect(router.currentRoute.value.fullPath).toBe('/page');
  });

  it('replaces the URL instead of adding a history entry', async () => {
    const { tab, router } = await setup('/page');

    tab.value = 'third';
    await flushPromises();
    router.back();
    await flushPromises();

    expect(router.currentRoute.value.fullPath).toBe('/page/third');
  });
});
