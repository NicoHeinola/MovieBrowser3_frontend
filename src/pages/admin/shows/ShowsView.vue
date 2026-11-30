<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { PageTabs, useRouteTab } from '@/components/common/page-tabs';
import { ShowBrowser } from '@/components/show/show-browser';
import { TagManager } from '@/components/tag/tag-manager';
import { TagType } from '@/enums/tag/TagType';

const router = useRouter();
const { tab } = useRouteTab<'shows' | 'categories' | 'link-tags'>();
const { t } = useI18n();

/**
 * Lists the shows with a tag, from its count in a tags table. The URL carries the filter, so the shows tab shows only
 * them, and Back returns to the tags.
 * @param param - The shows filter's URL param, such as `category`.
 * @param tagId - The tag id.
 * @returns Nothing.
 */
const showShowsWithTag = async (param: 'category' | 'link_tag', tagId: number): Promise<void> => {
  await router.push({ name: 'admin-shows', params: { tab: '' }, query: { [param]: String(tagId) } });
};
</script>

<template>
  <page-background />

  <page-container class="mb-12">
    <page-tabs />

    <div v-show="tab === 'shows'">
      <show-browser />
    </div>
    <div v-show="tab === 'categories'">
      <!-- A delete also deletes the category's Home section, and a rename shows in the section list -->
      <tag-manager
        :delete-note="t('categories.deleteNote')"
        :type="TagType.Show"
        @click:count="showShowsWithTag('category', $event)"
      />
    </div>
    <div v-show="tab === 'link-tags'">
      <tag-manager :type="TagType.ShowEntryLink" @click:count="showShowsWithTag('link_tag', $event)" />
    </div>
  </page-container>
</template>
