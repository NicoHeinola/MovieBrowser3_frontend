<script setup lang="ts">
import type { BannerPreviewDialogProps } from './bannerPreviewDialogProps';

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { HomeBanner } from '@/components/home-banner/home-banner';
import { TOP_NAVIGATION_HEIGHT } from '@/data/common/layout/topNavigationHeight';

const props = withDefaults(defineProps<BannerPreviewDialogProps>(), {
  imageSrc: null,
  videoSrc: null,
});

/** Whether the latest shows panel covers the banner, as it does on the home page. */
const showLatestShows = ref<boolean>(true);

/** Whether the navigation bar covers the top of the banner, as it does on the home page. */
const showNavigation = ref<boolean>(true);

const { t } = useI18n();
</script>

<template>
  <!-- eslint-disable-next-line vue/no-restricted-html-elements -- A full-screen page, without base-dialog's card. -->
  <v-dialog :model-value="props.modelValue" fullscreen @update:model-value="props.close()">
    <v-sheet class="position-relative overflow-hidden h-100" color="background">
      <!-- The home page's own banner. It starts at the top edge there too, behind the navigation. -->
      <home-banner
        :hide-latest-shows="!showLatestShows"
        :image-src="props.imageSrc"
        :video-src="props.videoSrc"
        preview
      />

      <!-- The real navigation bar is too heavy to mount here: only its fade, which darkens the banner, matters. -->
      <div
        :style="{ height: `${TOP_NAVIGATION_HEIGHT}px` }"
        class="navigation-fade position-absolute top-0 left-0 w-100"
        v-if="showNavigation"
      />

      <v-btn
        :aria-label="t('common.close')"
        class="position-absolute top-0 right-0 ma-4 glass-panel"
        icon="mdi-close"
        @click="props.close()"
      />

      <div class="position-absolute bottom-0 left-0 w-100 d-flex justify-center pa-4">
        <v-sheet class="d-flex ga-4 px-4" rounded="lg">
          <v-switch v-model="showLatestShows" :label="t('bannerPreview.latestShows')" color="primary" hide-details />
          <v-switch v-model="showNavigation" :label="t('bannerPreview.navigation')" color="primary" hide-details />
        </v-sheet>
      </div>
    </v-sheet>
  </v-dialog>
</template>
