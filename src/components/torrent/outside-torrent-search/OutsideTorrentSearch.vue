<script setup lang="ts">
import type { OutsideTorrentSiteKey } from './outsideTorrentSites';

import { ref } from 'vue';
import { useI18n } from 'vue-i18n';

import { SearchFilterDrawer } from '@/components/common/filter-drawer';
import { SearchToolbar } from '@/components/common/search-toolbar';
import { SplitButton } from '@/components/common/split-button';
import { OUTSIDE_TORRENT_SITES } from './outsideTorrentSites';
import { useOutsideTorrentSearch } from './useOutsideTorrentSearch';

const props = defineProps<{
  /** The site to search. Key the component by it: the search reads the site once. */
  site: OutsideTorrentSiteKey;
}>();

const isFilterDrawerVisible = ref<boolean>(false);

const siteDetails = OUTSIDE_TORRENT_SITES[props.site];

const { search, settings, filterDefinitions, mirror, activeFilterCount, clearFilters, openSearch, openMirror } =
  useOutsideTorrentSearch(siteDetails);
const { t } = useI18n();
</script>

<template>
  <search-toolbar
    v-model:search="search"
    v-model:sort="settings.sort"
    :active-filter-count="activeFilterCount"
    :placeholder="t('torrents.outside.searchPlaceholder', { host: mirror.host })"
    :sort-options="siteDetails.sortOptions"
    @click:filters="isFilterDrawerVisible = true"
    @submit="openSearch"
  >
    <template #append>
      <split-button
        :menu-label="t('torrents.outside.mirror')"
        append-icon="mdi-open-in-new"
        color="primary"
        rounded="pill"
        @click="openSearch"
      >
        {{ t('torrents.outside.open', { host: mirror.host }) }}

        <template #menu>
          <v-list-subheader>{{ t('torrents.outside.mirror') }}</v-list-subheader>
          <v-list-item
            v-for="candidate in siteDetails.mirrors"
            :active="candidate.host === mirror.host"
            :title="candidate.host"
            @click="settings.mirror = candidate.host"
            :key="candidate.host"
          >
            <template #append>
              <v-btn
                icon="mdi-open-in-new"
                size="x-small"
                variant="text"
                @click.stop="openMirror(candidate)"
                v-tooltip:end="t('torrents.openSite', { site: candidate.host })"
              />
            </template>
          </v-list-item>
        </template>
      </split-button>
    </template>
  </search-toolbar>

  <v-row justify="center">
    <v-col class="d-flex justify-center" cols="12">
      <v-alert class="flex-0-1" type="info">
        {{ t('torrents.outside.explanation', { site: siteDetails.title }) }}
      </v-alert>
    </v-col>
  </v-row>

  <!-- The results open on the site, so there is no count to show; the button only closes the drawer. -->
  <search-filter-drawer
    v-model:filters="settings.filters"
    v-model:is-shown="isFilterDrawerVisible"
    :active-filter-count="activeFilterCount"
    :apply-text="t('common.close')"
    :definitions="filterDefinitions"
    :is-loading="false"
    :total-results="0"
    @clear="clearFilters"
  />
</template>
