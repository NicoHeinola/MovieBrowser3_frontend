<script lang="ts" setup>
import type { PageTab } from '@/interfaces/common/navigation/PageTab';

import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';

import { getTabParam } from '@/utils/common/route/getTabParam';

const props = defineProps<{
  label: string;
  routeName: string;
  icon?: string;
  /** The page's tabs, from its route. A link with tabs lists them in a menu on hover. */
  tabs?: PageTab[];
  /** Counts to show on some tabs, keyed by the tab's value, such as the active downloads. */
  tabBadges?: Partial<Record<string, number>>;
}>();

const route = useRoute();
const { t } = useI18n();

/**
 * Whether a tab has a count. The link shows a dot then, so it is seen from any page. The numbers are in the menu: a
 * number on the link would draw the eye on every page, and change its width as it grows.
 */
const hasBadge = computed<boolean>(() => Object.values(props.tabBadges ?? {}).some((count) => (count ?? 0) > 0));

/** The open tab while this link's page is open, so the menu marks it. */
const openTab = computed<string | null>(() => {
  if (route.name !== props.routeName) {
    return null;
  }

  const param = route.params.tab;

  return typeof param === 'string' && param !== '' ? param : (props.tabs?.[0]?.value ?? null);
});
</script>

<template>
  <router-link :to="{ name: props.routeName }" class="d-flex ga-2 align-center nav-link-wrapper">
    <v-icon v-if="props.icon">
      {{ props.icon }}
    </v-icon>
    <span>
      {{ props.label }}
    </span>
    <v-badge color="primary" dot inline v-if="hasBadge" />

    <!-- A click on the link opens the page's first tab. The menu opens on hover, to jump to another tab. -->
    <v-menu
      :close-delay="100"
      :open-delay="150"
      activator="parent"
      location="bottom"
      offset="8"
      open-on-hover
      v-if="props.tabs && props.tabs.length > 0"
    >
      <v-list color="link" min-width="220">
        <v-list-item
          v-for="tab in props.tabs"
          :active="openTab === tab.value"
          :prepend-icon="tab.icon"
          :title="t(tab.titleKey)"
          :to="{ name: props.routeName, params: { tab: getTabParam(props.tabs, tab.value) } }"
          :key="tab.value"
        >
          <template #append v-if="props.tabBadges?.[tab.value]">
            <v-badge :content="props.tabBadges[tab.value]" color="primary" inline />
          </template>
        </v-list-item>
      </v-list>
    </v-menu>
  </router-link>
</template>

<style lang="scss" scoped>
.nav-link-wrapper {
  cursor: pointer;

  span {
    transition:
      color 220ms ease,
      text-shadow 220ms ease,
      transform 220ms ease;
  }

  :deep(.v-icon) {
    transition: color 220ms ease;
  }

  &:hover {
    color: rgb(var(--v-theme-link));
    text-decoration: none !important;
    text-shadow: 0 0 8px rgba(var(--v-theme-link), 0.55);

    span {
      transform: translateY(-2px);
    }

    :deep(.v-icon) {
      color: rgb(var(--v-theme-link)) !important;
    }
  }
}
</style>
