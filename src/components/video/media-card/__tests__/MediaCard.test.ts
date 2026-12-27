import { enableAutoUnmount, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';

import { useVideoAudioStore } from '@/stores/video/useVideoAudioStore';

import MediaCard from '../MediaCard.vue';

enableAutoUnmount(afterEach);

const playerStub = { name: 'YouTubePlayer', props: ['muted', 'volume'], template: '<div />' };

/**
 * Hovers a card until its player mounts.
 * @returns The card and its player.
 */
const mountPlaying = async () => {
  const wrapper = mount(MediaCard, {
    props: { title: 'Title', imageUrl: null, previewUrl: 'https://youtu.be/dQw4w9WgXcQ' },
    global: {
      plugins: [createVuetify({ components })],
      // The real v-lazy waits until the card scrolls into view.
      stubs: { YouTubePlayer: playerStub, VLazy: { template: '<div><slot /></div>' } },
    },
  });

  await wrapper.trigger('mouseenter');
  vi.advanceTimersByTime(700);
  await nextTick();

  const player = wrapper.findComponent(playerStub);
  return { wrapper, player };
};

describe('MediaCard', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    setActivePinia(createPinia());
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('plays unmuted at the shared volume, also after a mute in a drawer', async () => {
    const store = useVideoAudioStore();
    store.isMuted = true;
    store.volume = 40;

    const { player } = await mountPlaying();

    expect(player.props()).toMatchObject({ muted: false, volume: 40 });
  });

  it('stays muted while a preview plays in front of the page', async () => {
    const store = useVideoAudioStore();
    const { player } = await mountPlaying();

    const release = store.claimForeground();
    await nextTick();
    expect(player.props('muted')).toBe(true);

    release();
    await nextTick();
    expect(player.props('muted')).toBe(false);
  });
});
