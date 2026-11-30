<script lang="ts" setup>
import type { NavigationLinkItem } from './navigationLinkItem';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { captureComponentEl } from '@/utils/common/vue/captureComponentEl';

import NavigationLink from './NavigationLink.vue';
import NavIndicator from './NavIndicator.vue';

const props = defineProps<{
  links: NavigationLinkItem[];
}>();

const router = useRouter();

const linkEls = ref<HTMLElement[]>([]);
const linkRouteNames = props.links.map((link) => link.routeName);
/** Each link's page tabs, from its route, for the link's hover menu. Routes are fixed, so they are read once. */
const linkTabs = props.links.map((link) => router.resolve({ name: link.routeName }).meta.tabs ?? []);
</script>

<template>
  <v-list-item v-for="(link, index) in props.links" :key="link.routeName">
    <navigation-link
      :icon="link.icon"
      :label="link.label"
      :route-name="link.routeName"
      :tab-badges="link.tabBadges"
      :tabs="linkTabs[index]"
      :ref="(el) => captureComponentEl(linkEls, el, index)"
    />
  </v-list-item>
  <nav-indicator :link-els="linkEls" :link-route-names="linkRouteNames" />
</template>
