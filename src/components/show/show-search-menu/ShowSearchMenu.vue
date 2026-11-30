<script setup lang="ts">
import type { QuickSearchPage } from './QuickSearchPage';
import type { Show } from '@/interfaces/api/models/Show';
import type { RouteLocationNamedRaw } from 'vue-router';
import { onKeyStroke } from '@vueuse/core';
import { computed, ref, useTemplateRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import { useDisplay } from 'vuetify';

import { SearchResultList } from '@/components/common/search-result-list';
import { ADMIN_NAVIGATION_LINKS } from '@/data/common/navigation/adminNavigationLinks';
import { NavigationArea } from '@/enums/common/navigation/NavigationArea';
import { useShowDrawerStore } from '@/stores/show/useShowDrawerStore';
import { getCategoryNames } from '@/utils/show/getCategoryNames';

import { ShowListItem } from '../show-list-item';
import { filterQuickSearchPages } from './filterQuickSearchPages';
import { getQuickSearchPages } from './getQuickSearchPages';
import { useShowSearchMenu } from './useShowSearchMenu';

const props = defineProps<{
  /**
   * Where the search runs. In the admin area it finds the admin pages and their tabs too, opens a show in its editor,
   * and Enter lists the shows on the admin Shows page. Elsewhere a show opens in the show drawer, and Enter opens the
   * search page.
   */
  area: NavigationArea;
}>();

const isMenuShown = ref<boolean>(false);
const searchField = useTemplateRef<{ focus: () => void }>('searchField');

const isAdminArea = computed<boolean>(() => props.area === NavigationArea.Admin);
/** The search page Enter and "See all results" open, with the term as `q`. */
const searchRoute = computed<RouteLocationNamedRaw>(() =>
  isAdminArea.value ? { name: 'admin-shows', params: { tab: '' } } : { name: 'authenticated-search' },
);

const router = useRouter();
const showDrawerStore = useShowDrawerStore();
const { mdAndUp } = useDisplay();
const { search, term, shows, totalResults, isLoading, openSearchPage } = useShowSearchMenu(searchRoute);
const { t } = useI18n();

/** Every admin page and tab the search can open, by name, in the current language. */
const adminPages = computed<QuickSearchPage[]>(() =>
  getQuickSearchPages(
    ADMIN_NAVIGATION_LINKS,
    (routeName) => router.resolve({ name: routeName }).meta.tabs ?? [],
    (key) => t(key),
  ),
);

/** The pages whose name matches the term, only in the admin area. They need no request, so they show at once. */
const matchingPages = computed<QuickSearchPage[]>(() =>
  isAdminArea.value ? filterQuickSearchPages(adminPages.value, term.value) : [],
);

/** Whether the shows' group shows: while they load, or when some match. */
const isShowsGroupShown = computed<boolean>(() => isLoading.value || shows.value.length > 0);

/**
 * Reopens the suggestions when the field is clicked with a term still in it.
 * @returns void
 */
const openMenu = (): void => {
  isMenuShown.value = term.value !== '';
};

/**
 * Closes the menu and opens the picked show: in its editor in the admin area, in the show drawer elsewhere.
 * @param show - The picked show.
 * @returns void
 */
const selectShow = async (show: Show): Promise<void> => {
  isMenuShown.value = false;

  if (isAdminArea.value) {
    await router.push({ name: 'admin-show-edit', params: { showId: show.id } });

    return;
  }

  showDrawerStore.open(show.id);
};

/**
 * Closes the menu, clears the field and opens the picked page.
 * @param page - The picked page.
 * @returns void
 */
const openPage = async (page: QuickSearchPage): Promise<void> => {
  isMenuShown.value = false;
  search.value = '';
  await router.push(page.to);
};

/**
 * Closes the menu and opens the search page with the typed term.
 * @returns void
 */
const submit = async (): Promise<void> => {
  isMenuShown.value = false;
  await openSearchPage();
};

/**
 * Focuses the search field on Ctrl+K / Cmd+K. Below `md` the navigation hides the field, so the key is left to the
 * browser.
 * @param event - The shortcut key press.
 * @returns void
 */
const focusSearch = (event: KeyboardEvent): void => {
  if (!mdAndUp.value) {
    return;
  }

  event.preventDefault();
  searchField.value?.focus();
};

watch(term, (value) => {
  isMenuShown.value = value !== '';
});

onKeyStroke('k', (event) => {
  if (event.ctrlKey || event.metaKey) {
    focusSearch(event);
  }
});
</script>

<template>
  <v-menu v-model="isMenuShown" :open-on-click="false" location="bottom end" width="380">
    <template #activator="{ props: activatorProps }">
      <!-- The activator props carry the menu's anchor ref, so they go on a wrapper to keep the field's ref free. -->
      <div v-bind="activatorProps">
        <v-text-field
          v-model="search"
          :placeholder="isAdminArea ? t('nav.adminSearchPlaceholder') : t('show.searchPlaceholder')"
          class="glass-panel rounded-xl"
          color="link"
          prepend-inner-icon="mdi-magnify"
          rounded="xl"
          clearable
          @click="openMenu"
          @keydown.enter="submit"
          @keydown.esc="isMenuShown = false"
          ref="searchField"
        />
      </div>
    </template>

    <v-card class="glass-panel high mt-2" rounded="xl" border>
      <div class="d-flex flex-column py-4">
        <!-- Each group has a title in the admin area, where there are two. A group without results is left out. -->
        <search-result-list
          :empty-text="isAdminArea ? t('nav.noSearchMatches') : t('show.noMatchingShows')"
          :is-empty="shows.length === 0 && matchingPages.length === 0"
          :loading="isLoading"
        >
          <template #prepend v-if="isAdminArea && (matchingPages.length > 0 || isShowsGroupShown)">
            <template v-if="matchingPages.length > 0">
              <v-list-subheader>{{ t('nav.pages') }}</v-list-subheader>
              <v-list-item
                v-for="page in matchingPages"
                :prepend-icon="page.icon"
                :subtitle="page.subtitle"
                :title="page.title"
                @click="void openPage(page)"
                :key="page.title + (page.subtitle ?? '')"
              />
            </template>
            <v-divider class="my-2" v-if="matchingPages.length > 0 && isShowsGroupShown" />
            <v-list-subheader v-if="isShowsGroupShown">{{ t('nav.shows') }}</v-list-subheader>
          </template>

          <show-list-item
            v-for="show in shows"
            :show="show"
            :subtitle="getCategoryNames(show)"
            @click="void selectShow(show)"
            :key="show.id"
          />
        </search-result-list>
      </div>

      <v-divider />

      <v-card-actions class="pa-4">
        <v-btn color="primary" prepend-icon="mdi-magnify" rounded="pill" variant="flat" block @click="submit">
          {{
            totalResults > 0 && !isLoading
              ? t('show.seeAllResultsCount', { count: totalResults })
              : t('show.seeAllResults')
          }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-menu>
</template>
