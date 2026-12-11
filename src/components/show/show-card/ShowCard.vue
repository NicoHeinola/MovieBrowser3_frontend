<script lang="ts" setup>
import type { Show } from '@/interfaces/api/models/Show';
import { computed } from 'vue';

import { MediaCard } from '@/components/common/media-card';
import { useLongPress } from '@/composables/common/pointer/useLongPress';
import { getPrimaryTitle } from '@/utils/show/getPrimaryTitle';
import { getShowWatchStatusColor } from './getShowWatchStatusColor';

const props = withDefaults(
  defineProps<{
    show: Show;
    imageToUse?: 'card' | 'banner';
    width?: string | number;
    height?: string | number;
    /** Shows a play hint, since a click starts playback instead of opening the show. */
    playOnClick?: boolean;
    /** Covers the card with a loader while its playback starts. */
    loading?: boolean;
  }>(),
  {
    imageToUse: 'banner',
    width: '300px',
    height: '400px',
    playOnClick: false,
    loading: false,
  },
);

const emit = defineEmits<{
  (e: 'playing-video' | 'hover', value: boolean): void;
  (e: 'hold'): void;
}>();

const longPressHandlers = useLongPress(() => emit('hold'));

const playHint = 'Clicking the card starts playback. Hold the card to open the show instead.';

const cardImage = computed<string>(() => {
  if (props.imageToUse === 'card') return props.show.card_image_url;
  return props.show.banner_url;
});

const primaryTitle = computed<string>(() => getPrimaryTitle(props.show));

/** Single status color, gray when statuses are mixed or incomplete, `null` when none is set. */
const watchStatusColor = computed<string | null>(() => getShowWatchStatusColor(props.show));
</script>

<template>
  <media-card
    :bar-color="watchStatusColor"
    :height="props.height"
    :image-url="cardImage"
    :loading="props.loading"
    :preview-url="props.show.preview_url"
    :title="primaryTitle"
    :width="props.width"
    class="show-card"
    v-on="props.playOnClick ? longPressHandlers : {}"
    @hover="(value: boolean) => emit('hover', value)"
    @playing-video="(value: boolean) => emit('playing-video', value)"
  >
    <template #top-right="{ isHovered }">
      <v-fade-transition>
        <v-icon
          icon="mdi-play-circle"
          size="x-large"
          v-tooltip:top="playHint"
          v-if="props.playOnClick && isHovered && !props.loading"
        />
      </v-fade-transition>
    </template>
  </media-card>
</template>
