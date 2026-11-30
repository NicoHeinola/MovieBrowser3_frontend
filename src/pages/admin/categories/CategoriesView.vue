<script setup lang="ts">
import type { ShowSectionFormData } from '@/components/show/show-section-edit-dialog';
import type { ShowSection } from '@/interfaces/api/models/ShowSection';

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { TitledSection } from '@/components/common/titled-section';
import { ShowSectionEditDialog } from '@/components/show/show-section-edit-dialog';
import { ShowSectionList } from '@/components/show/show-section-list';
import { TagManager } from '@/components/tag/tag-manager';
import { useDialog } from '@/composables/common/dialog/useDialog';
import { TagType } from '@/enums/tag/TagType';
import { deepClone } from '@/utils/common/clone/deepClone';
import { useShowSections } from './useShowSections';

const dialog = useDialog();
const router = useRouter();
const { t } = useI18n();
const {
  sections: showSections,
  isLoading: isLoadingShowSections,
  isSavingOrder: isSavingSectionOrder,
  saveOrder: saveShowSectionOrder,
  refresh: refreshShowSections,
} = useShowSections();

/** The open tab: the categories (show tags), or the Home sections built from them. */
const tab = ref<'categories' | 'sections'>('categories');

/**
 * Lists the shows with a category, from its count in the categories table, on the Shows page.
 * @param tagId - The category's tag id.
 * @returns Nothing.
 */
const showShowsWithCategory = async (tagId: number): Promise<void> => {
  await router.push({ name: 'admin-shows', query: { category: String(tagId) } });
};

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
    <v-row class="mb-4" justify="center">
      <v-col cols="auto">
        <v-tabs v-model="tab">
          <v-tab prepend-icon="mdi-shape" value="categories">{{ t('categories.title') }}</v-tab>
          <v-tab prepend-icon="mdi-home-outline" value="sections">{{ t('categories.frontpageTitle') }}</v-tab>
        </v-tabs>
      </v-col>
    </v-row>

    <div v-show="tab === 'categories'">
      <!-- A delete also deletes the category's Home section, and a rename shows in the section list -->
      <tag-manager
        :delete-note="t('categories.deleteNote')"
        :type="TagType.Show"
        @click:count="showShowsWithCategory"
      />
    </div>
    <div v-show="tab === 'sections'">
      <v-row justify="center">
        <v-col cols="12" lg="8" md="10" xl="6">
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
    </div>
  </page-container>
</template>
