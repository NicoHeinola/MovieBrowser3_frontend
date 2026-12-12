<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed, ref, watch } from 'vue';
import { ExpandableText } from '@/components/common/expandable-text';
import { SectionContainer } from '@/components/common/section-container';
import { VolumeControl } from '@/components/common/volume-control';
import { YouTubePlayer } from '@/components/common/youtube-player';
import { useVideoAudioStore } from '@/stores/video/useVideoAudioStore';
import { canAutoplaySound } from '@/utils/common/media/canAutoplaySound';
import { getYouTubeVideoId } from '@/utils/common/youtube/getYouTubeVideoId';

const props = defineProps<{
  /** Whether the drawer around the hero is open. The video plays only while it is. */
  isShown: boolean;
  /** Tells one title from another: a new key starts the video and the description over. */
  mediaKey: string | number | null;
  title: string;
  description: string | null;
  /** A wide picture, shown while the trailer doesn't play. */
  imageUrl: string | null;
  /** A YouTube link. */
  trailerUrl: string | null;
}>();

const emit = defineEmits<{
  close: [];
}>();

defineSlots<{
  /** Buttons next to the close button, such as "pick another"; the page wires them to its own actions. */
  actions?: () => unknown;
  /** Icons above the title, such as the show's tags. */
  badges?: () => unknown;
}>();

const isDescriptionExpanded = ref<boolean>(false);
const isVideoPlaying = ref<boolean>(false);
const isVideoError = ref<boolean>(false);
/**
 * Mute applied by the app, such as when playback starts or while the browser blocks sound. It is dropped on the next
 * show or open.
 */
const isAutoMuted = defineModel<boolean>('autoMuted', { default: false });

/** The user's own volume and mute choice, remembered in this browser and never changed by the automatic mute. */
const { isMuted: isUserMuted, volume } = storeToRefs(useVideoAudioStore());

/** What the player and volume control use: muted by the user or the app. Setting it is always the user's choice. */
const isMuted = computed<boolean>({
  get: () => isAutoMuted.value || isUserMuted.value,
  set: (muted) => {
    isUserMuted.value = muted;
    isAutoMuted.value = false;
  },
});

let hideTimeoutId: ReturnType<typeof setTimeout> | null = null;

const videoId = computed<string | null>(() => getYouTubeVideoId(props.trailerUrl ?? undefined));

const canPlayVideo = computed<boolean>(() => Boolean(props.isShown && videoId.value) && !isVideoError.value);
const activeVideoId = computed<string>(() => videoId.value ?? 'drawer-video');

watch([() => props.mediaKey, () => props.isShown], () => {
  isVideoPlaying.value = false;
  isVideoError.value = false;
  // Discard the automatic mute so the user's own choice applies again, unless the browser would block the sound.
  isAutoMuted.value = !canAutoplaySound();
});

watch(
  () => props.isShown,
  (newVal) => {
    if (hideTimeoutId) {
      clearTimeout(hideTimeoutId);
      hideTimeoutId = null;
    }

    if (newVal) {
      return;
    }

    // Wait until the drawer close animation finishes.
    hideTimeoutId = setTimeout(() => {
      isVideoPlaying.value = false;
      isVideoError.value = false;
      isDescriptionExpanded.value = false;
    }, 220);
  },
);
</script>

<template>
  <!-- The top of a drawer: a title's trailer or picture, with its name and description over it. -->
  <div class="h-50 position-relative overflow-hidden w-100">
    <div class="hero-media position-absolute w-100 h-100 top-0 left-0">
      <v-fade-transition>
        <div class="youtube-video-container position-absolute top-0 left-0 w-100 h-100" v-if="canPlayVideo">
          <you-tube-player
            :muted="isMuted"
            :video-id="activeVideoId"
            :volume="volume"
            @error="isVideoError = true"
            @playing="isVideoPlaying = true"
          />
        </div>
      </v-fade-transition>

      <v-fade-transition>
        <v-img
          :src="props.imageUrl ?? undefined"
          class="w-100 h-100"
          cover
          v-if="(props.imageUrl && (!canPlayVideo || !isVideoPlaying)) || !videoId"
        />
      </v-fade-transition>
    </div>

    <div class="position-absolute w-100 h-100 top-0 left-0">
      <section-container class="d-flex flex-column justify-end h-100">
        <div class="d-flex flex-wrap ga-2">
          <slot name="badges" />
        </div>

        <h1>{{ props.title }}</h1>

        <expandable-text
          v-model="isDescriptionExpanded"
          :text="props.description ?? undefined"
          class="text-medium-emphasis"
        />
      </section-container>
    </div>

    <v-fade-transition>
      <volume-control
        v-model:muted="isMuted"
        v-model:volume="volume"
        class="position-absolute left-0 top-0 ma-4"
        v-if="isVideoPlaying"
      />
    </v-fade-transition>

    <div class="position-absolute right-0 top-0 ma-4 d-flex align-center ga-2">
      <slot name="actions" />
      <v-btn color="default" icon="mdi-close" variant="text" @click="emit('close')" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.youtube-video-container {
  :deep(iframe) {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 100vh;
    height: 100vw;
    transform: translate(-50%, -50%);

    @media (max-aspect-ratio: 16/9) {
      height: 100vh;
    }
  }
}

// Fade the media itself instead of painting surface color over it: the drawer is see-through glass, so a solid color
// would leave a hard line where the hero ends.
.hero-media {
  mask-image: linear-gradient(to top, transparent 0%, rgb(0 0 0 / 60%) 100%);
}
</style>
