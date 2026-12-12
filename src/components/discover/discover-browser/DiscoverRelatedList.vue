<script setup lang="ts">
import type { DiscoverRelatedGroup } from '@/interfaces/discover/DiscoverDetails';
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';

import { useI18n } from 'vue-i18n';
import { SectionLabel } from '@/components/common/section-label';

const props = defineProps<{
  group: DiscoverRelatedGroup;
  /** Whether a picked title still loads. The list waits for it and takes no clicks. */
  isLoading: boolean;
}>();

const emit = defineEmits<{
  /** A related title was clicked: the drawer switches to it. */
  'click:show': [show: DiscoverShow];
}>();

const { t } = useI18n();
</script>

<template>
  <!-- A list of related titles with a small poster each, like the show drawer's related shows. -->
  <v-row>
    <v-col cols="12">
      <section-label :title="t(props.group.titleKey)" />
    </v-col>

    <v-col
      v-for="related in props.group.shows"
      class="d-flex ga-4 align-center cursor-pointer"
      cols="12"
      @click="!props.isLoading && emit('click:show', related.show)"
      :key="related.show.key"
    >
      <v-img :src="related.show.posterUrl ?? undefined" class="flex-0-0 rounded" height="68" width="48" cover />

      <p
        :class="{ link: !props.isLoading, 'text-medium-emphasis': props.isLoading }"
        class="text-body-medium text-truncate flex-1-1"
      >
        {{ related.show.name }}
      </p>

      <v-icon
        color="secondary"
        icon="mdi-bookmark-check"
        v-tooltip:top="t('discover.inLibrary')"
        v-if="related.show.showId !== null"
      />
      <v-chip color="primary" size="small" variant="tonal" v-if="related.relationKey">
        {{ t(related.relationKey) }}
      </v-chip>
    </v-col>
  </v-row>
</template>
