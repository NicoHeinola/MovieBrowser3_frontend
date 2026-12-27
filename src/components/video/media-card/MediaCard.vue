<script lang="ts" setup>
import { computed, onBeforeUnmount, ref } from 'vue';

import { YouTubePlayer } from '@/components/common/youtube-player';
import { useVideoAudioStore } from '@/stores/video/useVideoAudioStore';
import { getYouTubeVideoId } from '@/utils/common/youtube/getYouTubeVideoId';

const props = withDefaults(
  defineProps<{
    title: string;
    imageUrl: string | null;
    /** A YouTube link that plays in place of the image while the card is hovered. */
    previewUrl?: string | null;
    width?: string | number;
    height?: string | number;
    /** Covers the card with a loader. */
    loading?: boolean;
    /** The color of a thin bar along the bottom edge, or none. */
    barColor?: string | null;
  }>(),
  {
    previewUrl: null,
    width: '300px',
    height: '400px',
    loading: false,
    barColor: null,
  },
);

const emit = defineEmits<{
  (e: 'playing-video' | 'hover', value: boolean): void;
}>();

defineSlots<{
  /** Icons in the top-left corner, such as a badge. */
  'top-left'?: () => unknown;
  /** Icons in the top-right corner. They get the hover state, to show a hint only while hovered. */
  'top-right'?: (props: { isHovered: boolean }) => unknown;
}>();

const isHovered = ref<boolean>(false);
const showVideo = ref<boolean>(false);
let hoverTimeout: ReturnType<typeof setTimeout> | null = null;

const videoAudioStore = useVideoAudioStore();

const videoId = computed<string | null>(() => {
  if (!showVideo.value) return null;
  return getYouTubeVideoId(props.previewUrl ?? undefined);
});

const onMouseEnter = () => {
  isHovered.value = true;
  emit('hover', true);

  if (!props.previewUrl) return;

  hoverTimeout = setTimeout(() => {
    showVideo.value = true;
    emit('playing-video', true);
  }, 700);
};

const onMouseLeave = () => {
  // This also runs on unmount, where a card that wasn't hovered has nothing to release.
  if (isHovered.value) {
    isHovered.value = false;
    emit('hover', false);
  }

  if (hoverTimeout) {
    clearTimeout(hoverTimeout);
    hoverTimeout = null;
  }

  if (showVideo.value) {
    showVideo.value = false;
    emit('playing-video', false);
  }
};

/** A card can unmount while hovered (e.g. on refetch); release the parent's hover and "playing" state with it. */
onBeforeUnmount(() => {
  onMouseLeave();
});
</script>

<template>
  <v-card
    :height="props.height"
    :min-width="props.width"
    :width="props.width"
    border="sm"
    class="media-card"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
  >
    <!-- v-lazy cross-fades its slot, so both layers are stacked to keep the outgoing one from pushing the other down. -->
    <v-lazy class="h-100 position-relative">
      <v-img
        :src="props.imageUrl ?? undefined"
        class="position-absolute top-0 left-0 h-100 w-100"
        style="pointer-events: none"
        cover
        v-if="!videoId"
      ></v-img>
      <div class="position-absolute top-0 left-0 h-100 w-100" style="pointer-events: none; overflow: hidden" v-else>
        <!-- A preview in front of the page, such as in the show drawer, keeps the sound to itself. -->
        <you-tube-player
          :muted="videoAudioStore.hasForegroundPreview"
          :video-id="videoId"
          :volume="videoAudioStore.volume"
          class="h-100 w-100"
          style="transform: scale(1.2)"
        />
      </div>
    </v-lazy>
    <div class="card-shadow position-absolute bottom-0 left-0 w-100" style="height: 20%" />
    <div class="position-absolute bottom-0 left-0 px-4 my-4 text-truncate" style="cursor: pointer; max-width: 100%">
      <p
        class="card-title text-truncate text-grey-lighten-2 ma-0 font-weight-bold"
        style="text-shadow: 0 0 5px black"
        v-tooltip:top="props.title"
      >
        {{ props.title }}
      </p>
    </div>
    <div class="position-absolute top-0 left-0 ma-2">
      <slot name="top-left" />
    </div>
    <div class="position-absolute top-0 right-0 ma-2">
      <slot :is-hovered="isHovered" name="top-right" />
    </div>
    <v-fade-transition>
      <div
        class="card-loader position-absolute top-0 left-0 h-100 w-100 d-flex align-center justify-center"
        v-if="props.loading"
      >
        <v-progress-circular color="secondary" indeterminate />
      </div>
    </v-fade-transition>
    <div
      :class="`bg-${props.barColor}`"
      class="position-absolute bottom-0 w-100"
      style="height: 3px"
      v-if="props.barColor"
    ></div>
  </v-card>
</template>

<style lang="scss" scoped>
.media-card {
  transition:
    transform 0.3s ease-in-out,
    border-color 0.3s ease-in-out,
    filter 0.3s ease-in-out;

  :deep(.v-img) {
    transition:
      transform 0.3s ease-in-out,
      filter 0.3s ease-in-out;

    transform: scale(1.22) translateY(0px);
  }

  &:hover {
    transform: translateY(-12px) scale(1.04);
    filter: brightness(105%);
    z-index: 100;

    border-color: rgb(var(--v-theme-secondary)) !important;

    :deep(.v-img) {
      cursor: pointer;
      transform: scale(1.14) translateY(12px);
      filter: contrast(120%) brightness(90%);
    }

    .card-title {
      color: rgb(var(--v-theme-secondary));
    }
  }

  .card-title {
    transition: color 0.3s ease-in-out;
  }

  .card-loader {
    background: rgb(var(--v-theme-background), 0.6);
    pointer-events: none;
  }

  .card-shadow {
    background: linear-gradient(
      to top,
      rgb(var(--v-theme-background), 0.96),
      rgb(var(--v-theme-background), 0.48) 48%,
      transparent 100%
    );
    opacity: 0.7;
    pointer-events: none;
  }
}
</style>
