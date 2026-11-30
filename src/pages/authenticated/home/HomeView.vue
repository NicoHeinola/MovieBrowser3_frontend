<script setup lang="ts">
import type { HomepageSection } from './HomepageSection';
import type { HomeShowsResponse } from './HomeShowsResponse';
import type { Show } from '@/interfaces/api/models/Show';
import type { ShowSection } from '@/interfaces/api/models/ShowSection';

import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { VCol, VLazy, VRow } from 'vuetify/components';
import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { TitledSection } from '@/components/common/titled-section';
import { HOME_BANNER_HEIGHT, HomeBanner } from '@/components/home-banner/home-banner';
import { ShowCarousel } from '@/components/show/show-carousel';
import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { useShowPlayback } from '@/composables/show/useShowPlayback';
import { TOP_NAVIGATION_HEIGHT } from '@/data/common/layout/topNavigationHeight';
import { TAG_FALLBACK_ICON } from '@/data/tag/tagFallbackIcon';
import { ShowQueryKey } from '@/enums/show/showQueryKey';
import { showSectionService } from '@/services/show/showSectionService';
import { showService } from '@/services/show/showService';
import { useSettingStore } from '@/stores/setting/useSettingStore';
import { useShowDrawerStore } from '@/stores/show/useShowDrawerStore';
import { WATCHED_SHOW_STATUSES } from '@/utils/show/watch-status/watchedShowStatuses';
import { homepageSections } from './homepageSections';

/**
 * How far the banner reaches past the top of the window, in pixels, on top of the navigation bar's height. It lifts
 * the Continue Watching row below the banner, so that the row's corner fits exactly.
 */
const BANNER_EXTRA_LIFT = 6;

const isPlayingCardVideo = ref<boolean>(false);
let bannerResumeTimeout: ReturnType<typeof setTimeout> | null = null;

const settingStore = useSettingStore();
const showDrawerStore = useShowDrawerStore();
const { playShow, startingShowId } = useShowPlayback();

const { t } = useI18n();

const showsQuery = useAPIQuery<HomeShowsResponse>({
  queryKey: [ShowQueryKey.HomeShows],
  queryFn: async () => {
    const [random, sections] = await Promise.all([
      showService.list({ filter: { exclude_watch_status: WATCHED_SHOW_STATUSES }, sort: 'random', page: { size: 20 } }),
      showSectionService.list({ sort: 'sort_order', page: { number: 0, size: 0 } }),
    ]);

    const sectionShows = await Promise.all(
      sections.data.map((section: ShowSection) =>
        showService.list({
          filter: { 'tags.id': String(section.tag_id) },
          sort: '-created_at',
          page: { size: 20 },
        }),
      ),
    );

    return {
      randomShows: random.data,
      categorySections: sections.data.map((section: ShowSection) => ({
        title: section.tag.name,
        subtitle: section.description ?? '',
        icon: section.tag.icon ?? TAG_FALLBACK_ICON,
        iconColor: 'primary',
        dataKey: `showSection-${section.id}`,
        lazyLoad: true,
      })),
      categoryShows: Object.fromEntries(
        sections.data.map((section: ShowSection, index: number) => [
          `showSection-${section.id}`,
          sectionShows[index]?.data ?? [],
        ]),
      ),
    };
  },
  placeholderData: {
    randomShows: [],
    categorySections: [],
    categoryShows: {},
  },
});

/** Separate from the other lists so playback can refetch it without reshuffling the random picks. */
const continueWatchingQuery = useAPIQuery<Show[]>({
  queryKey: [ShowQueryKey.ContinueWatchingShows],
  queryFn: async () => {
    const response = await showService.list({
      filter: { has_watch_progress: '1' },
      sort: '-last_watched_at',
      page: { size: 20 },
    });

    return response.data;
  },
});

const sections = computed<HomepageSection[]>(() => [
  ...homepageSections.map((section) => ({
    ...section,
    title: t(section.title),
    subtitle: t(section.subtitle),
    emptyText: section.emptyText ? t(section.emptyText) : undefined,
  })),
  ...(showsQuery.data.value?.categorySections ?? []),
]);

const showMap = computed<Record<string, Show[]>>(() => ({
  continueToWatchShows: continueWatchingQuery.data.value ?? [],
  randomShows: showsQuery.data.value?.randomShows ?? [],
  ...showsQuery.data.value?.categoryShows,
}));

/** Refetches of the continue watching list keep its cards visible, so only its first load counts. */
const isLoading = computed<boolean>(
  () => settingStore.isLoading || showsQuery.isFetching.value || continueWatchingQuery.isLoading.value,
);

const onPlayingVideoUpdate = (isPlaying: boolean) => {
  if (bannerResumeTimeout) {
    clearTimeout(bannerResumeTimeout);
    bannerResumeTimeout = null;
  }

  if (isPlaying) {
    isPlayingCardVideo.value = true;
  } else {
    bannerResumeTimeout = setTimeout(() => {
      isPlayingCardVideo.value = false;
    }, 700);
  }
};
</script>

<template>
  <page-background
    :background-style="{
      background: [
        'linear-gradient(180deg,',
        `rgb(var(--v-theme-background)) ${HOME_BANNER_HEIGHT},`,
        'rgb(var(--v-theme-background-lighten-1)) 2000px)',
      ].join(' '),
    }"
    :pattern-style="{
      clipPath: 'inset(71vh 0 0 0)',
      background: [
        'linear-gradient(180deg,',
        'rgba(var(--v-theme-pattern-start), 0) 71vh,',
        'rgba(var(--v-theme-pattern-start), 0.1) 80vh,',
        'rgba(var(--v-theme-pattern-start), 0.25) 85vh,',
        'rgba(var(--v-theme-pattern-start), 0.2) 90vh,',
        'rgba(var(--v-theme-pattern-end), 0.2) 100%)',
      ].join(' '),
      opacity: '0.4',
    }"
  />
  <home-banner
    :disable-video-playback="isPlayingCardVideo"
    :style="{ marginTop: `-${TOP_NAVIGATION_HEIGHT + BANNER_EXTRA_LIFT}px` }"
  />

  <page-container class="pr-0 pt-0" fluid>
    <v-row gap="48">
      <v-col v-for="section in sections" cols="12" :key="section.dataKey">
        <component :is="section.lazyLoad ? VLazy : 'div'">
          <titled-section
            :icon="section.icon"
            :icon-color="section.iconColor"
            :subtitle="section.subtitle"
            :title="section.title"
          >
            <v-skeleton-loader type="image" v-if="isLoading" />

            <show-carousel
              :play-on-click="section.playOnClick"
              :shows="showMap[section.dataKey] ?? []"
              :starting-show-id="section.playOnClick ? startingShowId : null"
              :style="{ left: '-48px', width: 'calc(100% + 48px)', position: 'relative' }"
              drag-class="pl-12 pr-12"
              @click:show="(show: Show) => showDrawerStore.open(show.id)"
              @play:show="playShow"
              @playing-video="onPlayingVideoUpdate"
              v-else
            />

            <div class="d-flex" v-if="!isLoading && (showMap[section.dataKey]?.length ?? 0) === 0">
              <v-alert class="flex-0-0" type="info">
                <p class="text-no-wrap">{{ section.emptyText ?? t('home.noShowsInCategory') }}</p>
              </v-alert>
            </div>
          </titled-section>
        </component>
      </v-col>
    </v-row>
  </page-container>
</template>
