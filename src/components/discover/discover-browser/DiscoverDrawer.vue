<script setup lang="ts">
import type { DiscoverDetails } from '@/interfaces/discover/DiscoverDetails';
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useDisplay } from 'vuetify';
import { SectionContainer } from '@/components/common/section-container';
import { MediaHero } from '@/components/video/media-hero';
import { useForegroundVideo } from '@/composables/video/useForegroundVideo';
import DiscoverRelatedList from './DiscoverRelatedList.vue';

const props = defineProps<{
  /** The title in the drawer. Its card's name, poster and trailer show until its details load. */
  show: DiscoverShow | null;
  /** The title's details, or null until the first title loads. */
  details: DiscoverDetails | null;
  /** Whether a newly picked title loads while the previous one stays. */
  isSwitchingShow: boolean;
}>();

const emit = defineEmits<{
  /** A related title was clicked: the drawer switches to it. */
  'click:show': [show: DiscoverShow];
}>();

const isShown = defineModel<boolean>('isShown', { required: true });

const isPreviewAutoMuted = ref<boolean>(false);

const { xlAndUp } = useDisplay();
const { t } = useI18n();

useForegroundVideo(isShown);
</script>

<template>
  <!-- A title of an outside catalog, laid out like the library's show drawer. -->
  <v-navigation-drawer
    v-model="isShown"
    :width="xlAndUp ? 600 : 400"
    class="glass-panel high"
    location="right"
    style="height: 100vh !important; top: 0; z-index: 2000"
    temporary
  >
    <media-hero
      v-model:auto-muted="isPreviewAutoMuted"
      :description="props.details?.description ?? null"
      :image-url="props.details?.bannerUrl ?? props.show?.posterUrl ?? null"
      :is-shown="isShown"
      :media-key="props.show?.key ?? null"
      :title="props.show?.name ?? ''"
      :trailer-url="props.show?.trailerUrl ?? null"
      @close="isShown = false"
    >
      <template #badges>
        <v-chip color="secondary" prepend-icon="mdi-bookmark-check" size="small" v-if="props.show?.showId">
          {{ t('discover.inLibrary') }}
        </v-chip>
      </template>
    </media-hero>

    <section-container class="pt-0">
      <v-skeleton-loader type="chip@3, list-item-two-line@4" v-if="!props.details" />

      <template v-else>
        <v-row>
          <v-col class="d-flex flex-wrap ga-2" cols="12">
            <v-chip
              v-for="(fact, index) in props.details.facts"
              :prepend-icon="fact.icon"
              :text="'text' in fact ? fact.text : t(fact.textKey, fact.params ?? {})"
              size="small"
              variant="tonal"
              :key="index"
            />
          </v-col>

          <v-col class="d-flex flex-wrap ga-2" cols="12" v-if="props.details.genres.length > 0">
            <v-chip v-for="genre in props.details.genres" :text="genre" color="primary" size="small" :key="genre" />
          </v-col>

          <v-col v-for="credit in props.details.credits" cols="12" :key="credit.labelKey">
            <p class="text-body-medium">
              <span class="text-medium-emphasis">{{ t(credit.labelKey) }}:</span> {{ credit.names.join(', ') }}
            </p>
          </v-col>

          <v-col class="d-flex flex-wrap ga-2" cols="12">
            <v-btn
              v-for="link in props.details.links"
              :href="link.url"
              append-icon="mdi-open-in-new"
              size="small"
              target="_blank"
              variant="tonal"
              :key="link.url"
            >
              {{ link.siteName }}
            </v-btn>
          </v-col>
        </v-row>

        <template v-for="group in props.details.relatedGroups" :key="group.titleKey">
          <v-row>
            <v-col cols="12">
              <v-divider />
            </v-col>
          </v-row>

          <discover-related-list
            :group="group"
            :is-loading="props.isSwitchingShow"
            @click:show="(show: DiscoverShow) => emit('click:show', show)"
          />
        </template>
      </template>
    </section-container>
  </v-navigation-drawer>
</template>
