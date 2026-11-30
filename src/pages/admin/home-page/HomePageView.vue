<script setup lang="ts">
import type { ShowSectionFormData } from '@/components/show/show-section-edit-dialog';
import type { ShowSection } from '@/interfaces/api/models/ShowSection';

import { useI18n } from 'vue-i18n';
import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { PageTabs, useRouteTab } from '@/components/common/page-tabs';
import { TitledSection } from '@/components/common/titled-section';
import { DefaultMediaSection } from '@/components/home-banner/default-media-section';
import { ShowSectionEditDialog } from '@/components/show/show-section-edit-dialog';
import { ShowSectionList } from '@/components/show/show-section-list';
import { useDialog } from '@/composables/common/dialog/useDialog';
import { useFreshSettings } from '@/composables/setting/useFreshSettings';
import { NARROW_COLUMN } from '@/data/common/layout/narrowColumn';
import { deepClone } from '@/utils/common/clone/deepClone';
import { useShowSections } from './useShowSections';

const dialog = useDialog();
const { tab } = useRouteTab<'banner' | 'sections'>();
const { t } = useI18n();
const {
  sections: showSections,
  isLoading: isLoadingShowSections,
  isSavingOrder: isSavingSectionOrder,
  saveOrder: saveShowSectionOrder,
  refresh: refreshShowSections,
} = useShowSections();

// The banner tab edits the default banner media, which are settings.
useFreshSettings();

const getEmptyShowSection = (): ShowSectionFormData => {
  const sections = showSections.value;
  const nextSortOrder = sections.length > 0 ? Math.max(...sections.map((section) => section.sort_order)) + 1 : 0;

  return {
    id: 0,
    tag: null,
    description: null,
    sort_order: nextSortOrder,
  };
};

const openEditShowSectionDialog = async (showSection?: ShowSection): Promise<void> => {
  const refresh = await dialog.showDialog({
    component: ShowSectionEditDialog,
    props: {
      showSection: showSection ? deepClone(showSection) : getEmptyShowSection(),
      usedTagIds: showSections.value
        .filter((section) => section.id !== showSection?.id)
        .map((section) => section.tag_id),
    },
  });

  if (refresh) {
    await refreshShowSections();
  }
};
</script>

<template>
  <page-background />

  <page-container class="mb-12">
    <page-tabs />

    <!-- Both tabs stay mounted, and their rows share one gap, so the content doesn't jump on a switch. -->
    <v-row gap="48" v-show="tab === 'banner'">
      <default-media-section is-video />
      <default-media-section />
    </v-row>

    <v-row gap="48" justify="center" v-show="tab === 'sections'">
      <v-col v-bind="NARROW_COLUMN">
        <titled-section :subtitle="t('categories.frontpageSubtitle')" :title="t('categories.frontpageTitle')">
          <v-row>
            <template v-if="isLoadingShowSections">
              <v-col v-for="n in 4" class="d-flex" cols="12" :key="n">
                <v-skeleton-loader class="rounded-e-0" height="51px" type="text" width="45px" />
                <v-skeleton-loader class="flex-1-1 rounded-0" type="text" />
                <v-skeleton-loader class="rounded-s-0" type="text" width="70px" />
              </v-col>
            </template>

            <template v-else>
              <v-col cols="12" v-if="showSections.length > 0">
                <show-section-list
                  v-model:sections="showSections"
                  :disabled="isSavingSectionOrder"
                  @edit="openEditShowSectionDialog"
                  @reorder="saveShowSectionOrder"
                />
              </v-col>

              <v-col class="d-flex" cols="12" v-else>
                <v-alert class="flex-0-1" type="info">{{ t('categories.frontpageEmpty') }}</v-alert>
              </v-col>
            </template>
          </v-row>

          <template #append>
            <div class="d-flex flex-1-1 justify-end">
              <v-btn
                :disabled="isSavingSectionOrder"
                color="primary"
                icon="mdi-plus"
                @click="void openEditShowSectionDialog()"
              />
            </div>
          </template>
        </titled-section>
      </v-col>
    </v-row>
  </page-container>
</template>
