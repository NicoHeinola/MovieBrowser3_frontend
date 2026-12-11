<script setup lang="ts">
import { PageBackground } from '@/components/common/page-background';
import { PageContainer } from '@/components/common/page-container';
import { PageTabs, useRouteTab } from '@/components/common/page-tabs';
import { AniListDiscover } from '@/components/discover/anilist-discover';
import { CinemetaDiscover } from '@/components/discover/cinemeta-discover';
import { CinemetaType } from '@/enums/discover/CinemetaType';

const { tab } = useRouteTab<'anime' | 'series' | 'movies'>();
</script>

<template>
  <page-background />

  <page-container class="mb-12">
    <!-- Each tab's search has its own filters and rows, so a switch starts the next tab on its rows. -->
    <page-tabs clears-query />

    <!--
      Each tab mounts only while it is open, so a tab asks its catalog for its rows only when the admin opens it:
      AniList allows about 30 requests a minute. The query cache shows a tab again at once. The keys give Series and
      Movies a copy each, as each reads its type once.
    -->
    <ani-list-discover v-if="tab === 'anime'" />
    <cinemeta-discover :type="CinemetaType.Series" key="series" v-else-if="tab === 'series'" />
    <cinemeta-discover :type="CinemetaType.Movie" key="movies" v-else />
  </page-container>
</template>
