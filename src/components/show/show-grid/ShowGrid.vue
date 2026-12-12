<script setup lang="ts">
import type { Show } from '@/interfaces/api/models/Show';
import { computed } from 'vue';
import { MediaGrid } from '@/components/common/media-grid';
import { ShowCard } from '@/components/show/show-card';
import { parseCssNumeric } from '@/utils/common/css/parseCssNumeric';

const props = withDefaults(
  defineProps<{
    shows: Show[];
    rows?: number;
    cols?: number;
    cardWidth?: string | number;
    cardHeight?: string | number;
  }>(),
  {
    rows: 1,
  },
);

const emit = defineEmits<{
  (e: 'click:show', value: Show): void;
  (e: 'hover:show', value: boolean): void;
}>();

const selectedShow = defineModel<Show | null>('selectedShow', {
  default: null,
});

const effectiveCols = computed<number>(() => {
  if (props.shows.length === 0) return 1;
  return Math.min(props.cols ?? Infinity, props.shows.length);
});

const showsToShow = computed<Show[]>(() => {
  const count = effectiveCols.value * props.rows;
  return props.shows.slice(0, count);
});

const bannerCardContainerWidth = computed<string>(() => {
  const basePadding = 40;
  // Match cardWidth but as a number for calculation
  const baseCardSize = parseCssNumeric(props.cardWidth, 300);

  if (effectiveCols.value > 1) {
    return (basePadding + baseCardSize) * effectiveCols.value - 30 + 'px';
  }
  return baseCardSize + 10 + 'px';
});
</script>

<template>
  <div :style="{ maxWidth: `max(${bannerCardContainerWidth}, 100%)` }">
    <media-grid :item-key="(show: Show) => show.id" :items="showsToShow">
      <template #default="{ item: show }">
        <show-card
          :height="cardHeight"
          :show="show"
          :width="cardWidth"
          image-to-use="card"
          @click="emit('click:show', show)"
          @hover="(isHovered: boolean) => emit('hover:show', isHovered)"
          @mouseenter="selectedShow = show"
        />
      </template>
    </media-grid>
  </div>
</template>
