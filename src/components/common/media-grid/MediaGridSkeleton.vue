<script setup lang="ts">
import type { StyleValue } from 'vue';
import { computed } from 'vue';
import { MEDIA_GRID_CARD_SIZE } from '@/utils/common/media-grid/mediaGridCardSize';
import MediaGrid from './MediaGrid.vue';

const props = defineProps<{
  /** How many cards to stand in for, normally the page size. */
  count: number;
  /** Size of the grid that replaces the skeleton, so the cards appear where the skeleton was. */
  gridStyle: StyleValue;
}>();

/** One number for each card to stand in for, from 1 up. */
const cardNumbers = computed<number[]>(() => Array.from({ length: props.count }, (_, index) => index + 1));
</script>

<template>
  <v-row justify="center">
    <v-col class="d-flex justify-center" cols="12">
      <div :style="props.gridStyle" class="d-flex justify-center flex-0-0">
        <media-grid :item-key="(cardNumber: number) => cardNumber" :items="cardNumbers">
          <v-skeleton-loader :height="MEDIA_GRID_CARD_SIZE.height" :width="MEDIA_GRID_CARD_SIZE.width" type="ossein" />
        </media-grid>
      </div>
    </v-col>
  </v-row>
</template>
