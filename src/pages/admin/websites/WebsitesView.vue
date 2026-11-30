<script setup lang="ts">
import { useRouter } from 'vue-router';
import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { PageTabs, useRouteTab } from '@/components/common/page-tabs';
import { TagManager } from '@/components/tag/tag-manager';
import { WebsiteBrowser } from '@/components/website/website-browser';
import { TagType } from '@/enums/tag/TagType';

const router = useRouter();
const { tab } = useRouteTab<'websites' | 'tags'>();

/**
 * Lists the websites using a tag, from its count in the tags table. The URL carries the filter, so the websites tab
 * shows only them, and Back returns to the tags.
 * @param tagId - The tag id.
 * @returns Nothing.
 */
const showWebsitesWithTag = async (tagId: number): Promise<void> => {
  await router.push({ name: 'admin-websites', params: { tab: '' }, query: { tag: String(tagId) } });
};
</script>

<template>
  <page-background />

  <page-container class="mb-12">
    <page-tabs />

    <div v-show="tab === 'websites'">
      <website-browser />
    </div>
    <div v-show="tab === 'tags'">
      <tag-manager :type="TagType.Website" @click:count="showWebsitesWithTag" />
    </div>
  </page-container>
</template>
