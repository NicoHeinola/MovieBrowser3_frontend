<script setup lang="ts">
import type { DiscoverRow } from '@/interfaces/discover/DiscoverRow';
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';

import { useI18n } from 'vue-i18n';
import { DragScrollContainer } from '@/components/common/drag-scroll-container';
import { MediaCard } from '@/components/common/media-card';
import { TitledSection } from '@/components/common/titled-section';
import { CAROUSEL_CARD_SIZE } from '@/data/common/layout/carouselCardSize';

const props = defineProps<{
  rows: DiscoverRow[];
  /** Each row's shows, in the order of `rows`. */
  shows: DiscoverShow[][];
  loading: boolean;
}>();

const { t } = useI18n();
</script>

<template>
  <!-- The catalogs of a source, laid out like the home page's rows of shows. -->
  <v-row gap="48">
    <v-col v-for="(row, index) in props.rows" cols="12" :key="row.titleKey">
      <titled-section :icon="row.icon" :subtitle="t(row.subtitleKey)" :title="t(row.titleKey)" icon-color="primary">
        <v-skeleton-loader type="image" v-if="props.loading" />

        <div class="d-flex" v-else-if="(props.shows[index]?.length ?? 0) === 0">
          <v-alert class="flex-0-0" type="info">
            <p class="text-no-wrap">{{ t('discover.emptyRow') }}</p>
          </v-alert>
        </div>

        <div class="w-100 overflow-visible" v-else>
          <!-- The padding leaves room above the cards for the hovered one to rise into, as in the home page's rows -->
          <drag-scroll-container class="pt-16 mt-n16 overflow-x-auto overflow-y-hidden d-flex w-100">
            <media-card
              v-for="discoverShow in props.shows[index]"
              :height="CAROUSEL_CARD_SIZE.height"
              :image-url="discoverShow.posterUrl"
              :preview-url="discoverShow.trailerUrl"
              :title="discoverShow.name"
              :width="CAROUSEL_CARD_SIZE.width"
              style="border-radius: 0"
              :key="discoverShow.key"
            >
              <template #top-left>
                <v-icon
                  color="secondary"
                  icon="mdi-bookmark-check"
                  size="x-large"
                  v-tooltip:top="t('discover.inLibrary')"
                  v-if="discoverShow.showId !== null"
                />
              </template>
            </media-card>
          </drag-scroll-container>
        </div>
      </titled-section>
    </v-col>
  </v-row>
</template>
