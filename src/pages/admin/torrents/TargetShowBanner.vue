<script setup lang="ts">
import type { Show } from '@/interfaces/api/models/Show';

import { useI18n } from 'vue-i18n';
import { CoverImage } from '@/components/common/cover-image';
import { getPrimaryTitle } from '@/utils/show/getPrimaryTitle';

const props = defineProps<{
  /** The show torrents go into. */
  show: Show;
}>();

const emit = defineEmits<{
  /** The user stops adding to this show, to use the page as usual. */
  clear: [];
}>();

const { t } = useI18n();
</script>

<template>
  <!-- Says the page is in show mode: every download button adds to this show, without asking which one. -->
  <v-card class="d-flex align-center ga-4 pa-4" color="primary" variant="tonal">
    <cover-image :image-url="props.show.card_image_url" icon="mdi-television-classic" size="large" />

    <div class="d-flex flex-column flex-1-1">
      <span>
        <i18n-t keypath="torrents.target.title" scope="global">
          <template #show>
            <span class="font-weight-bold">{{ getPrimaryTitle(props.show) }}</span>
          </template>
        </i18n-t>
      </span>
      <span class="text-body-small text-medium-emphasis">{{ t('torrents.target.hint') }}</span>
    </div>

    <v-btn
      icon="mdi-close"
      size="small"
      variant="text"
      @click="emit('clear')"
      v-tooltip:bottom="t('torrents.target.clear')"
    />
  </v-card>
</template>
