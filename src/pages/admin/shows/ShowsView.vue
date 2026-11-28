<script setup lang="ts">
import { ref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';
import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { ShowBrowser } from '@/components/features/show/show-browser';
import { TagManager } from '@/components/features/tag/tag-manager';
import { TagType } from '@/enums/tag/TagType';

const { t } = useI18n();

/** The open tab: the shows, or the tags their seasons' and movies' links share. */
const tab = ref<'shows' | 'link-tags'>('shows');
/** Not named `showBrowser`: the template would resolve `<show-browser>` to that binding instead of the component. */
const browser = useTemplateRef<InstanceType<typeof ShowBrowser>>('browser');

/**
 * Lists the shows with a link that has a tag, from its count in the link tags table.
 * @param tagId - The tag id.
 * @returns void
 */
const showShowsWithLinkTag = (tagId: number): void => {
  browser.value?.showShowsWithLinkTag(tagId);
  tab.value = 'shows';
};
</script>

<template>
  <page-background />

  <page-container class="mb-12">
    <v-row class="mb-4" justify="center">
      <v-col cols="auto">
        <v-tabs v-model="tab">
          <v-tab prepend-icon="mdi-movie-edit" value="shows">{{ t('nav.shows') }}</v-tab>
          <v-tab prepend-icon="mdi-tag-multiple-outline" value="link-tags">{{ t('show.entryLinkTags') }}</v-tab>
        </v-tabs>
      </v-col>
    </v-row>

    <div v-show="tab === 'shows'">
      <show-browser ref="browser" />
    </div>
    <div v-show="tab === 'link-tags'">
      <tag-manager :type="TagType.ShowEntryLink" @click:count="showShowsWithLinkTag" />
    </div>
  </page-container>
</template>
