<script setup lang="ts">
import { onBeforeUnmount, ref, toRef } from 'vue';
import { useDisplay } from 'vuetify';
import { SectionContainer } from '@/components/common/section-container';
import { useForegroundVideo } from '@/composables/video/useForegroundVideo';
import { useShowDrawerStore } from '@/stores/show/useShowDrawerStore';
import SelectedShowEntries from './entries/SelectedShowEntries.vue';
import RelatedShowsPanel from './RelatedShowsPanel.vue';
import SelectedShowHero from './SelectedShowHero.vue';
import { useSelectedShow } from './useSelectedShow';

const isPreviewAutoMuted = ref<boolean>(false);

const { xlAndUp } = useDisplay();
const showDrawerStore = useShowDrawerStore();
const isShown = toRef(showDrawerStore, 'isShown');
const showId = toRef(showDrawerStore, 'showId');
const { isSwitchingShow, show } = useSelectedShow(showId, isShown);

useForegroundVideo(isShown);

onBeforeUnmount(() => {
  // The drawer goes away with the navigation, such as on logout, and must not come back open.
  showDrawerStore.close();
});
</script>

<template>
  <v-navigation-drawer
    :model-value="isShown"
    :width="xlAndUp ? 600 : 400"
    class="glass-panel high"
    location="right"
    style="height: 100vh !important; top: 0; z-index: 2000"
    temporary
    @update:model-value="(shown: boolean) => !shown && showDrawerStore.close()"
  >
    <selected-show-hero
      v-model:auto-muted="isPreviewAutoMuted"
      :is-shown="isShown"
      :show="show"
      @close="showDrawerStore.close()"
    >
      <template #actions v-if="showDrawerStore.action">
        <component :is="showDrawerStore.action" />
      </template>
    </selected-show-hero>

    <section-container class="pt-0">
      <selected-show-entries :is-shown="isShown" :show="show" @playback-start="isPreviewAutoMuted = true" />
      <related-shows-panel v-model:show-id="showId" :is-loading="isSwitchingShow" :show="show" />
    </section-container>
  </v-navigation-drawer>
</template>
