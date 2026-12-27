<script setup lang="ts">
import type { Show } from '@/interfaces/api/models/Show';

import { useIntersectionObserver } from '@vueuse/core';
import { storeToRefs } from 'pinia';
import { computed, ref, useTemplateRef, watch } from 'vue';

import { VolumeControl } from '@/components/common/volume-control';
import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { ShowQueryKey } from '@/enums/show/showQueryKey';
import { showService } from '@/services/show/showService';
import { useSettingStore } from '@/stores/setting/useSettingStore';
import { useShowDrawerStore } from '@/stores/show/useShowDrawerStore';
import { useVideoAudioStore } from '@/stores/video/useVideoAudioStore';
import { canAutoplaySound } from '@/utils/common/media/canAutoplaySound';

import { HOME_BANNER_HEIGHT } from './homeBannerHeight';
import { LATEST_SHOWS_MAX_COLS } from './latestShowsMaxCols';
import LatestShowsPanel from './LatestShowsPanel.vue';
import MediaBanner from './MediaBanner.vue';
import { useHomeBanner } from './useHomeBanner';

const props = withDefaults(
  defineProps<{
    /**
     * Draws the banner as a preview: it shows exactly `imageSrc` and `videoSrc`, and the show cards can't be clicked.
     * Without it, the banner picks its own media, as on the home page.
     */
    preview?: boolean;
    /** The image to preview. Only used with `preview`. */
    imageSrc?: string | null;
    /** The YouTube url to preview. Only used with `preview`. */
    videoSrc?: string | null;
    /** Hides the latest shows panel. */
    hideLatestShows?: boolean;
    /** Stops the video, for example while a video plays somewhere else on the page. */
    disableVideoPlayback?: boolean;
  }>(),
  {
    preview: false,
    imageSrc: null,
    videoSrc: null,
    hideLatestShows: false,
    disableVideoPlayback: false,
  },
);

/** Under this visible share, the banner counts as scrolled away and its video stops. */
const MIN_VISIBLE_RATIO = 0.5;

/** Whether the user scrolled most of the banner off the screen. */
const isScrolledAway = ref<boolean>(false);

const isVideoPlaying = ref<boolean>(false);
/** Mute the browser forces on a video started before the user interacted with the page. The volume control lifts it. */
const isSoundBlocked = ref<boolean>(!canAutoplaySound());

const bannerRef = useTemplateRef<InstanceType<typeof MediaBanner>>('banner');
const settingStore = useSettingStore();
const showDrawerStore = useShowDrawerStore();
/** The volume and mute choice the user picked for previews, shared with the show drawer. */
const { isMuted: isUserMuted, volume, hasForegroundPreview } = storeToRefs(useVideoAudioStore());
const {
  selectedShow,
  isPointerOver,
  background: homeBackground,
} = useHomeBanner(
  () => settingStore.bannerDefaultBackgrounds,
  () => showDrawerStore.isShown,
);

const latestShowsQuery = useAPIQuery<Show[]>({
  queryKey: [ShowQueryKey.HomeBannerLatestShows],
  queryFn: async () => {
    const response = await showService.list({ sort: '-created_at', page: { size: LATEST_SHOWS_MAX_COLS } });

    return response.data;
  },
  // Nothing needs the shows while the panel is hidden.
  enabled: computed<boolean>(() => !props.hideLatestShows),
});

/** Banner cards don't play previews; the banner itself plays the hovered show's video. */
const latestShows = computed<Show[]>(() =>
  (latestShowsQuery.data.value ?? []).map((show: Show) => ({ ...show, preview_url: null })),
);

const image = computed<string | null>(() => (props.preview ? props.imageSrc : homeBackground.value));

/** The selected show's video, or else a random default video, picked again each time the selected show goes. */
const video = computed<string | null>(() => {
  if (props.preview) {
    return props.videoSrc;
  }

  if (selectedShow.value) {
    return selectedShow.value.preview_url;
  }

  const defaultVideos = settingStore.bannerDefaultVideos;
  if (defaultVideos.length === 0) {
    return null;
  }

  const index = Math.floor(Math.random() * defaultVideos.length);

  return defaultVideos[index] ?? null;
});

const isVideoStopped = computed<boolean>(
  () => isScrolledAway.value || hasForegroundPreview.value || props.disableVideoPlayback,
);

/** What the player and volume control use. Setting it is the user's choice, which also lifts the forced mute. */
const isMuted = computed<boolean>({
  get: () => isSoundBlocked.value || isUserMuted.value,
  set: (muted) => {
    isUserMuted.value = muted;
    isSoundBlocked.value = false;
  },
});

/**
 * Puts the hovered card's show on the banner. The cards' copies have no preview video, so it takes the loaded show.
 * @param show - The hovered show, or null.
 * @returns void
 */
const selectShow = (show: Show | null): void => {
  selectedShow.value = latestShowsQuery.data.value?.find((latestShow: Show) => latestShow.id === show?.id) ?? null;
};

watch([video, isVideoStopped], () => {
  // A new player starts, so check again whether it may start with sound.
  isSoundBlocked.value = !canAutoplaySound();
});

// Not `useElementVisibility`: it counts the banner as visible while any pixel of it is on screen.
useIntersectionObserver(
  () => bannerRef.value?.$el as HTMLElement | undefined,
  (entries: IntersectionObserverEntry[]) => {
    // The last entry is the newest one.
    const entry = entries.at(-1);

    if (entry) {
      isScrolledAway.value = entry.intersectionRatio < MIN_VISIBLE_RATIO;
    }
  },
  { threshold: MIN_VISIBLE_RATIO },
);
</script>

<template>
  <media-banner
    v-model:playing="isVideoPlaying"
    :disable-video-playback="isVideoStopped"
    :image-src="image"
    :muted="isMuted"
    :style="{ height: HOME_BANNER_HEIGHT }"
    :video-src="video"
    :volume="volume"
    ref="banner"
  >
    <!-- A preview is only for looking at: clicking a show there has nothing to open. -->
    <latest-shows-panel
      :loading="settingStore.isLoading || latestShowsQuery.isLoading.value"
      :selected-show="props.preview ? null : selectedShow"
      :shows="latestShows"
      :style="props.preview ? { pointerEvents: 'none' } : undefined"
      @click:show="(show: Show) => showDrawerStore.open(show.id)"
      @hover:show="(isHovered: boolean) => (isPointerOver = isHovered)"
      @update:selected-show="selectShow"
      v-if="!props.hideLatestShows"
    >
      <template #title-append>
        <v-fade-transition>
          <!-- A preview turns the panel's clicks off, but its sound stays adjustable. -->
          <volume-control
            v-model:muted="isMuted"
            v-model:volume="volume"
            style="pointer-events: auto"
            plain
            v-if="isVideoPlaying"
          />
        </v-fade-transition>
      </template>
    </latest-shows-panel>
  </media-banner>
</template>
