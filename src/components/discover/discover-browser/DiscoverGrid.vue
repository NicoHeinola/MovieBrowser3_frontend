<script setup lang="ts">
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';

import { SHOW_GRID_CARD_SIZE } from '@/utils/show/show-grid/showGridCardSize';
import { SHOW_GRID_GAP } from '@/utils/show/show-grid/showGridGap';
import DiscoverCard from './DiscoverCard.vue';

const props = defineProps<{
  shows: DiscoverShow[];
}>();
</script>

<template>
  <!-- One page of a discover search, in the search page's grid of cards. -->
  <v-row :gap="SHOW_GRID_GAP" class="w-100">
    <v-col v-for="discoverShow in props.shows" cols="auto" :key="discoverShow.key">
      <discover-card
        :discover-show="discoverShow"
        :height="SHOW_GRID_CARD_SIZE.height"
        :width="SHOW_GRID_CARD_SIZE.width"
      />
    </v-col>
  </v-row>
</template>
