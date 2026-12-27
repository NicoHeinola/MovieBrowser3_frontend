import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { createVuetify } from 'vuetify';

import { YouTubePlayer } from '@/components/common/youtube-player';
import MediaBanner from '../MediaBanner.vue';

// VImg polls on a timer that only unmounting clears, and it would otherwise fire after jsdom is torn down.
enableAutoUnmount(afterEach);

const video = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';

/**
 * Mounts the banner with a video that has started playing.
 * @param props - Props on top of an image and a video.
 * @returns The mounted banner.
 */
const mountPlaying = async (props: Record<string, unknown> = {}) => {
  const wrapper = mount(MediaBanner, {
    props: { imageSrc: 'a.jpg', videoSrc: video, ...props },
    global: { plugins: [createVuetify()], stubs: { YouTubePlayer: true } },
  });

  wrapper.findComponent(YouTubePlayer).vm.$emit('playing');
  await wrapper.vm.$nextTick();

  return wrapper;
};

describe('MediaBanner', () => {
  it('hides the image while the video plays', async () => {
    const wrapper = await mountPlaying();

    expect(wrapper.find('.v-img').exists()).toBe(false);
  });

  it('keeps the video on top when only the image changes', async () => {
    const wrapper = await mountPlaying();

    await wrapper.setProps({ imageSrc: 'b.jpg' });

    expect(wrapper.find('.v-img').exists()).toBe(false);
  });

  it('shows the image again while a new video loads', async () => {
    const wrapper = await mountPlaying();

    await wrapper.setProps({ videoSrc: 'https://www.youtube.com/watch?v=9bZkp7q19f0' });

    expect(wrapper.find('.v-img').exists()).toBe(true);
  });

  it('shows the image again and reports no playing video when the video fails', async () => {
    const wrapper = await mountPlaying();

    wrapper.findComponent(YouTubePlayer).vm.$emit('error');
    await wrapper.vm.$nextTick();

    expect(wrapper.find('.v-img').exists()).toBe(true);
    expect(wrapper.emitted('update:playing')).toEqual([[true], [false]]);
  });

  it('reports no playing video once playback is turned off', async () => {
    const wrapper = await mountPlaying();

    await wrapper.setProps({ disableVideoPlayback: true });

    expect(wrapper.findComponent(YouTubePlayer).exists()).toBe(false);
    expect(wrapper.emitted('update:playing')).toEqual([[true], [false]]);
  });

  it('plays with the given sound', async () => {
    const wrapper = await mountPlaying({ muted: false, volume: 65 });

    expect(wrapper.findComponent(YouTubePlayer).props()).toMatchObject({ muted: false, volume: 65 });
  });
});
