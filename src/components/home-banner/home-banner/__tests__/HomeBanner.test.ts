import type { Show } from '@/interfaces/api/models/Show';
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import { flushPromises, mount } from '@vue/test-utils';
import { createPinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';
import { createVuetify } from 'vuetify';

import { VolumeControl } from '@/components/common/volume-control';
import { showService } from '@/services/show/showService';
import { useVideoAudioStore } from '@/stores/video/useVideoAudioStore';
import { canAutoplaySound } from '@/utils/common/media/canAutoplaySound';
import HomeBanner from '../HomeBanner.vue';
import LatestShowsPanel from '../LatestShowsPanel.vue';
import MediaBanner from '../MediaBanner.vue';

vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({
  useCommonSnackbar: () => ({ showAPIErrorSnackbar: vi.fn() }),
}));

vi.mock('@/utils/common/media/canAutoplaySound', () => ({ canAutoplaySound: vi.fn() }));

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

/** Reports the banner's visible share, as the browser does when the user scrolls. */
let scrollBannerTo: (intersectionRatio: number) => void;

class FakeIntersectionObserver {
  constructor(callback: (entries: { intersectionRatio: number }[]) => void) {
    scrollBannerTo = (intersectionRatio) => callback([{ intersectionRatio }]);
  }

  observe(): void {}

  disconnect(): void {}
}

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
        LatestShowsPanel: { props: ['shows', 'selectedShow'], template: '<div><slot name="title-append" /></div>' },
        MediaBanner: {
          props: ['imageSrc', 'videoSrc', 'disableVideoPlayback', 'muted', 'volume'],
          template: '<div><slot /></div>',
        },
      },
    },
  });

  await flushPromises();

  return wrapper;
};

describe('HomeBanner', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    vi.mocked(canAutoplaySound).mockReturnValue(true);
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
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

  it('stops the video while most of the banner is scrolled off the screen', async () => {
    const wrapper = await mountBanner();
    const banner = wrapper.findComponent(MediaBanner);

    scrollBannerTo(0.4);
    await flushPromises();
    expect(banner.props('disableVideoPlayback')).toBe(true);

    scrollBannerTo(0.6);
    await flushPromises();
    expect(banner.props('disableVideoPlayback')).toBe(false);
  });

  it("shows the volume control next to the latest shows' title while the video plays", async () => {
    const wrapper = await mountBanner();
    const panel = wrapper.findComponent(LatestShowsPanel);

    expect(panel.findComponent(VolumeControl).exists()).toBe(false);

    wrapper.findComponent(MediaBanner).vm.$emit('update:playing', true);
    await flushPromises();

    expect(panel.findComponent(VolumeControl).exists()).toBe(true);
  });

  it("saves the volume control's mute as the user's choice", async () => {
    const wrapper = await mountBanner();
    wrapper.findComponent(MediaBanner).vm.$emit('update:playing', true);
    await flushPromises();

    wrapper.findComponent(VolumeControl).vm.$emit('update:muted', false);
    await flushPromises();

    expect(useVideoAudioStore().isMuted).toBe(false);
    expect(wrapper.findComponent(MediaBanner).props('muted')).toBe(false);
  });

  it('starts muted while the browser blocks sound, and checks again when the video restarts', async () => {
    vi.mocked(canAutoplaySound).mockReturnValue(false);
    const wrapper = await mountBanner();
    const banner = wrapper.findComponent(MediaBanner);
    const videoAudioStore = useVideoAudioStore();
    videoAudioStore.isMuted = false;
    await flushPromises();

    expect(banner.props('muted')).toBe(true);
    expect(videoAudioStore.isMuted).toBe(false);

    vi.mocked(canAutoplaySound).mockReturnValue(true);
    await wrapper.setProps({ disableVideoPlayback: true });

    expect(banner.props('muted')).toBe(false);
  });

  it('unmutes a video the browser started muted once the user turns the sound on', async () => {
    vi.mocked(canAutoplaySound).mockReturnValue(false);
    const wrapper = await mountBanner();
    const banner = wrapper.findComponent(MediaBanner);
    banner.vm.$emit('update:playing', true);
    await flushPromises();

    wrapper.findComponent(VolumeControl).vm.$emit('update:muted', false);
    await flushPromises();

    expect(banner.props('muted')).toBe(false);
  });

  it('checks again whether sound may start when the video changes', async () => {
    vi.mocked(canAutoplaySound).mockReturnValue(false);
    const wrapper = await mountBanner({ preview: true, videoSrc: 'first-video' });
    useVideoAudioStore().isMuted = false;

    vi.mocked(canAutoplaySound).mockReturnValue(true);
    await wrapper.setProps({ videoSrc: 'second-video' });

    expect(wrapper.findComponent(MediaBanner).props('muted')).toBe(false);
  });

  it('hides the latest shows without loading them', async () => {
    const wrapper = await mountBanner({ hideLatestShows: true });

    expect(wrapper.findComponent(LatestShowsPanel).exists()).toBe(false);
    expect(showService.list).not.toHaveBeenCalled();
  });
});
