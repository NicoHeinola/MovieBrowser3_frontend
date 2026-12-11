<script setup lang="ts">
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';

import { useI18n } from 'vue-i18n';
import { MediaCard } from '@/components/common/media-card';

const props = defineProps<{
  discoverShow: DiscoverShow;
  width: number;
  height: number;
}>();

const { t } = useI18n();
</script>

<template>
  <!-- A title of an outside catalog, with a bookmark when the library has it. -->
  <media-card
    :height="props.height"
    :image-url="props.discoverShow.posterUrl"
    :preview-url="props.discoverShow.trailerUrl"
    :title="props.discoverShow.name"
    :width="props.width"
    style="border-radius: 0"
  >
    <template #top-left>
      <v-icon
        color="secondary"
        icon="mdi-bookmark-check"
        size="x-large"
        v-tooltip:top="t('discover.inLibrary')"
        v-if="props.discoverShow.showId !== null"
      />
    </template>
  </media-card>
</template>
