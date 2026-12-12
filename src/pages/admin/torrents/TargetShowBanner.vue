<script setup lang="ts">
import type { TorrentTarget } from '@/interfaces/torrent/TorrentTarget';

import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { CoverImage } from '@/components/common/cover-image';

const props = defineProps<{
  /** Where torrents go. */
  target: TorrentTarget;
}>();

const emit = defineEmits<{
  /** The user stops adding to this target, to use the page as usual. */
  clear: [];
}>();

const { t } = useI18n();

/** The i18n keys of the banner's title and hint: a new show's, or a library show's. */
const textKeys = computed<{ title: string; hint: string }>(() =>
  props.target.isNewShow
    ? { title: 'torrents.target.newShowTitle', hint: 'torrents.target.newShowHint' }
    : { title: 'torrents.target.title', hint: 'torrents.target.hint' },
);
</script>

<template>
  <!-- Says the page is in show mode: every download button adds to this target, without asking which show. -->
  <v-card class="d-flex align-center ga-4 pa-4" color="primary" variant="tonal">
    <cover-image :image-url="props.target.imageUrl" icon="mdi-television-classic" size="large" />

    <div class="d-flex flex-column flex-1-1">
      <span>
        <i18n-t :keypath="textKeys.title" scope="global">
          <template #show>
            <span class="font-weight-bold">{{ props.target.name }}</span>
          </template>
        </i18n-t>
      </span>
      <span class="text-body-small text-medium-emphasis">
        {{ t(textKeys.hint) }}
      </span>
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
