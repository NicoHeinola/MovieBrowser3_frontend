<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { TagManager } from '@/components/features/tag/tag-manager';
import { WebsiteBrowser } from '@/components/features/website/website-browser';
import { TagType } from '@/enums/tag/TagType';

const { t } = useI18n();

const tab = ref<'websites' | 'tags'>('websites');
/** Not named `websiteBrowser`: the template would resolve `<website-browser>` to that binding instead of the component. */
const browser = useTemplateRef<InstanceType<typeof WebsiteBrowser>>('browser');

/**
 * Lists the websites using a tag, from its count in the tags table.
 * @param tagId - The tag id.
 * @returns void
 */
const showWebsitesWithTag = (tagId: number): void => {
  browser.value?.showWebsitesWithTag(tagId);
  tab.value = 'websites';
};
</script>

<template>
  <page-background />

  <page-container class="mb-12">
    <v-row class="mb-4" justify="center">
      <v-col cols="auto">
        <v-tabs v-model="tab">
          <v-tab prepend-icon="mdi-web" value="websites">{{ t('nav.websites') }}</v-tab>
          <v-tab prepend-icon="mdi-tag-multiple-outline" value="tags">{{ t('websites.tags') }}</v-tab>
        </v-tabs>
      </v-col>
    </v-row>

    <div v-show="tab === 'websites'">
      <website-browser ref="browser" />
    </div>
    <div v-show="tab === 'tags'">
      <tag-manager :type="TagType.Website" @click:count="showWebsitesWithTag" />
    </div>
  </page-container>
</template>
