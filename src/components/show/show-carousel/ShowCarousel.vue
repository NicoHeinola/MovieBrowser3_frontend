<script setup lang="ts">
import type { Show } from '@/interfaces/api/models/Show';
import type { ClassValue, StyleValue } from 'vue';
import { DragScrollContainer } from '@/components/common/drag-scroll-container';
import { ShowCard } from '@/components/show/show-card';
import { CAROUSEL_CARD_SIZE } from '@/data/common/layout/carouselCardSize';

const props = withDefaults(
  defineProps<{
    shows: Show[];
    cardWidth?: string | number;
    cardHeight?: string | number;
    dragClass?: ClassValue;
    dragStyle?: StyleValue;
    /** Clicking a card starts playback, and holding it opens the show instead. */
    playOnClick?: boolean;
    /** The show whose card shows a loader while its playback starts. */
    startingShowId?: number | null;
  }>(),
  {
    cardWidth: CAROUSEL_CARD_SIZE.width,
    cardHeight: CAROUSEL_CARD_SIZE.height,
    playOnClick: false,
    startingShowId: null,
  },
);

const emit = defineEmits<{
  (e: 'click:show' | 'play:show', value: Show): void;
  (e: 'playing-video', value: boolean, show: Show | null): void;
}>();

/**
 * Plays the clicked show when the carousel plays on click, otherwise opens it.
 * @param show - The clicked show.
 */
const onShowClick = (show: Show): void => {
  if (props.playOnClick) {
    emit('play:show', show);
    return;
  }

  emit('click:show', show);
};

const onPlayingVideo = (value: boolean, show: Show | null) => {
  emit('playing-video', value, show);
};
</script>

<template>
  <div class="w-100 overflow-visible">
    <!-- The padding leaves room above the cards for the hovered one to rise into -->
    <drag-scroll-container
      :class="[props.dragClass, 'pt-16 mt-n16 overflow-x-auto overflow-y-hidden d-flex w-100']"
      :style="props.dragStyle"
    >
      <show-card
        v-for="show in props.shows"
        :height="cardHeight"
        :loading="show.id === props.startingShowId"
        :play-on-click="props.playOnClick"
        :show="show"
        :width="cardWidth"
        image-to-use="card"
        style="border-radius: 0"
        @click.stop="onShowClick(show)"
        @hold="emit('click:show', show)"
        @playing-video="(value: boolean) => onPlayingVideo(value, show)"
        :key="show.id"
      />
    </drag-scroll-container>
  </div>
</template>
