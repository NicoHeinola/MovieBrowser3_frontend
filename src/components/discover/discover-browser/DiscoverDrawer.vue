<script setup lang="ts">
import type { DiscoverDetails } from '@/interfaces/discover/DiscoverDetails';
import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useDisplay } from 'vuetify';
import { SectionContainer } from '@/components/common/section-container';
import { SectionLabel } from '@/components/common/section-label';
import { MediaHero } from '@/components/video/media-hero';
import { useForegroundVideo } from '@/composables/video/useForegroundVideo';
import DiscoverDrawerActions from './DiscoverDrawerActions.vue';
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
      <!-- The genres label the title, like the show drawer's tags -->
      <template #badges>
        <v-chip color="secondary" prepend-icon="mdi-bookmark-check" size="small" v-if="props.show?.showId">
          {{ t('discover.inLibrary') }}
        </v-chip>
        <v-chip v-for="genre in props.details?.genres ?? []" :text="genre" color="primary" size="small" :key="genre" />
      </template>

      <!-- The title's pages on other sites, which are rarely needed -->
      <template #actions v-if="props.details && props.details.links.length > 0">
        <v-menu location="bottom end">
          <template #activator="{ props: menuProps }">
            <v-btn
              v-bind="menuProps"
              color="default"
              icon="mdi-dots-vertical"
              variant="text"
              v-tooltip:bottom="t('discover.links')"
            />
          </template>

          <v-list density="compact">
            <v-list-item
              v-for="link in props.details.links"
              :href="link.url"
              :title="t('discover.openOn', { site: link.siteName })"
              append-icon="mdi-open-in-new"
              rel="noopener"
              target="_blank"
              :key="link.url"
            />
          </v-list>
        </v-menu>
      </template>
    </media-hero>

    <section-container class="pt-0">
      <v-row v-if="props.show">
        <v-col cols="12">
          <discover-drawer-actions :show="props.show" @close="isShown = false" />
        </v-col>
      </v-row>

      <v-row>
        <v-col cols="12">
          <v-divider />
        </v-col>
      </v-row>

      <v-skeleton-loader type="list-item-two-line@4" v-if="!props.details" />

      <template v-else>
        <!-- Each fact as a dim label over its value, two to a row; long ones such as the cast take a full row -->
        <v-row v-if="props.details.facts.length > 0">
          <v-col cols="12">
            <section-label :title="t('discover.details')" />
          </v-col>

          <v-col v-for="fact in props.details.facts" :cols="fact.isWide ? 12 : 6" :key="fact.labelKey">
            <p class="text-label-medium text-medium-emphasis">{{ t(fact.labelKey) }}</p>
            <p class="text-body-medium">{{ 'text' in fact ? fact.text : t(fact.textKey, fact.params ?? {}) }}</p>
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
