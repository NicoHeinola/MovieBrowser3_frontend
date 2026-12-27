<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { YouTubePlayer } from '@/components/common/youtube-player';
import { getYouTubeVideoId } from '@/utils/common/youtube/getYouTubeVideoId';

const props = withDefaults(
  defineProps<{
    imageSrc?: string | null;
    disableVideoPlayback?: boolean;
    videoSrc?: string | null;
    /** Whether the video plays without sound. */
    muted?: boolean;
    /** The video's volume from 0 to 100. */
    volume?: number;
  }>(),
  {
    imageSrc: null,
    disableVideoPlayback: false,
    videoSrc: null,
    muted: true,
    volume: 20,
  },
);

/** Whether the video plays. The banner sets it; the page only reads it. */
const isVideoPlaying = defineModel<boolean>('playing', { default: false });

const isVideoError = ref<boolean>(false);

const videoId = computed<string | null>(() => getYouTubeVideoId(props.videoSrc ?? undefined));

const canPlayYouTubeVideo = computed<boolean>(
  () => Boolean(videoId.value) && !isVideoError.value && !props.disableVideoPlayback,
);

const shouldShowImage = computed<boolean>(
  () => Boolean(props.imageSrc) && (!isVideoPlaying.value || !canPlayYouTubeVideo.value),
);

const activeVideoId = computed<string>(() => videoId.value ?? '');

/**
 * Falls back to the image when the video can't play.
 * @returns void
 */
const handleVideoError = (): void => {
  isVideoPlaying.value = false;
  isVideoError.value = true;
};

// An image change must not reset this: a running player never reports `playing` again, so the image would stay on top.
watch([() => props.videoSrc, () => props.disableVideoPlayback], () => {
  isVideoPlaying.value = false;
  isVideoError.value = false;
});
</script>

<template>
  <div class="w-100 position-relative">
    <v-fade-transition>
      <div
        class="banner-media-layer banner-video-container position-absolute top-0 left-0 w-100 h-100 overflow-hidden"
        style="pointer-events: none"
        :key="activeVideoId"
        v-if="canPlayYouTubeVideo"
      >
        <you-tube-player
          :muted="props.muted"
          :video-id="activeVideoId"
          :volume="props.volume"
          @error="handleVideoError"
          @playing="isVideoPlaying = true"
        />
      </div>
    </v-fade-transition>

    <v-fade-transition>
      <v-img
        :src="props.imageSrc ?? undefined"
        class="banner-media-layer position-absolute top-0 left-0 w-100 h-100"
        height="100%"
        cover
        :key="props.imageSrc ?? 'fallback-image'"
        v-if="shouldShowImage"
      ></v-img>
    </v-fade-transition>

    <div class="position-absolute w-100 h-100 d-flex flex-column align-center justify-center top-0">
      <slot />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.banner-media-layer {
  filter: brightness(0.6);
  mask-image: linear-gradient(
    to top,
    rgb(var(--v-theme-background), 0) calc(0%),
    rgb(var(--v-theme-background), 0.1) calc(12%),
    rgb(var(--v-theme-background), 1) calc(100%)
  );
  mask-repeat: no-repeat;
  mask-size: 100% 100%;
}

.banner-video-container {
  :deep(iframe) {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 100vw;
    height: 100vh;
    transform: translate(-50%, -50%);

    @media (min-aspect-ratio: 16/9) {
      height: 56.25vw;
    }

    @media (max-aspect-ratio: 16/9) {
      width: 177.78vh;
    }
  }
}
</style>
