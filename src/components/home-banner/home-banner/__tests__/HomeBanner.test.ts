import type { Show } from '@/interfaces/api/models/Show';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { createVuetify } from 'vuetify';

import { showService } from '@/services/show/showService';
import HomeBanner from '../HomeBanner.vue';
import LatestShowsPanel from '../LatestShowsPanel.vue';
import MediaBanner from '../MediaBanner.vue';

vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({
  useCommonSnackbar: () => ({ showAPIErrorSnackbar: vi.fn() }),
}));

vi.mock('@/services/show/showService', () => ({
  showService: {
    list: vi.fn(),
  },
}));

/** The settings the banner reads: one default background and no default videos. */
const settingStore = reactive<{
  isLoading: boolean;
  bannerDefaultBackgrounds: string[];
  bannerDefaultVideos: string[];
}>({
  isLoading: false,
  bannerDefaultBackgrounds: ['default.jpg'],
  bannerDefaultVideos: [],
});
vi.mock('@/stores/setting/useSettingStore', () => ({ useSettingStore: () => settingStore }));

const meta = { current_page: 1, last_page: 1, per_page: 5, total: 1 };

const latestShow = { id: 1, banner_url: 'show.jpg', preview_url: 'show-video' } as Show;

/**
 * Mounts the banner with its media and panel stubbed and waits for its requests.
 * @param props - The banner's props.
 * @returns The mounted banner.
 */
const mountBanner = async (props: Record<string, unknown> = {}) => {
  const wrapper = mount(HomeBanner, {
    props,
    global: {
      plugins: [
        createPinia(),
        createVuetify(),
        [VueQueryPlugin, { queryClient: new QueryClient({ defaultOptions: { queries: { retry: false } } }) }],
      ],
      stubs: {
        LatestShowsPanel: { props: ['shows', 'selectedShow'], template: '<div />' },
        MediaBanner: { props: ['imageSrc', 'videoSrc'], template: '<div><slot /></div>' },
      },
    },
  });

  await flushPromises();

  return wrapper;
};

describe('HomeBanner', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(showService.list).mockResolvedValue({ data: [latestShow], meta });
  });

  it('loads the latest shows, completed ones too, without their preview videos', async () => {
    const wrapper = await mountBanner();

    expect(showService.list).toHaveBeenCalledWith({ sort: '-created_at', page: { size: 5 } });
    expect(wrapper.findComponent(LatestShowsPanel).props('shows')).toEqual([{ ...latestShow, preview_url: null }]);
  });

  it('shows a default background on the home page', async () => {
    const wrapper = await mountBanner();

    expect(wrapper.findComponent(MediaBanner).props()).toMatchObject({ imageSrc: 'default.jpg', videoSrc: null });
  });

  it("puts a selected show's media on the banner", async () => {
    const wrapper = await mountBanner();

    wrapper.findComponent(LatestShowsPanel).vm.$emit('update:selectedShow', { ...latestShow, preview_url: null });
    await flushPromises();

    expect(wrapper.findComponent(MediaBanner).props()).toMatchObject({ imageSrc: 'show.jpg', videoSrc: 'show-video' });
  });

  it('shows exactly the given media in a preview, with shows that cannot be clicked', async () => {
    const wrapper = await mountBanner({ preview: true, imageSrc: 'try.jpg', videoSrc: null });
    const panel = wrapper.findComponent(LatestShowsPanel);

    panel.vm.$emit('update:selectedShow', latestShow);
    await flushPromises();

    expect(wrapper.findComponent(MediaBanner).props()).toMatchObject({ imageSrc: 'try.jpg', videoSrc: null });
    expect(panel.attributes('style')).toContain('pointer-events: none');
  });

  it('hides the latest shows without loading them', async () => {
    const wrapper = await mountBanner({ hideLatestShows: true });

    expect(wrapper.findComponent(LatestShowsPanel).exists()).toBe(false);
    expect(showService.list).not.toHaveBeenCalled();
  });
});
