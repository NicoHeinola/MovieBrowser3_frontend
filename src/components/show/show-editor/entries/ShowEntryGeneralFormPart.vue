<script setup lang="ts">
import type { ShowEntryFormData } from './ShowEntryFormData';
import type { ShowEntryLinkFormData } from './ShowEntryLinkFormData';
import type { AnimeSearchDialogProps } from '@/components/anime/anime-search-dialog';
import type { AnimeSearchResult } from '@/interfaces/anime/AnimeSearchResult';
import type { Tag } from '@/interfaces/api/models/Tag';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { AnimeSearchDialog } from '@/components/anime/anime-search-dialog';
import { TagAutocomplete } from '@/components/tag/tag-autocomplete';
import { useDialog } from '@/composables/common/dialog/useDialog';
import { useLinkTagGuess } from '@/composables/show/useLinkTagGuess';
import { AnimeSearchSource } from '@/enums/anime/AnimeSearchSource';
import { ShowEntryType } from '@/enums/show/ShowEntryType';
import { TagType } from '@/enums/tag/TagType';
import { SHOW_ENTRY_REQUEST_LIMITS } from '@/interfaces/api/requests/showEntryRequestLimits';
import { urlRule } from '@/rules/urlRule';
import { getUnsavedRowKey } from '@/utils/common/sortable/getUnsavedRowKey';
import { getWebsiteHostname } from '@/utils/website/getWebsiteHostname';
import FormItemList from '../FormItemList.vue';
import { getRules } from './showEntriesFormRules';

const { showTitle = '' } = defineProps<{
  /** The show's primary title, which the anime searches start from. */
  showTitle?: string;
}>();

const entry = defineModel<ShowEntryFormData>('entry', { required: true });

const dialog = useDialog();
const { guessLinkTag, fillMissingLinkTag } = useLinkTagGuess();
const { t } = useI18n();

const rules = computed<ReturnType<typeof getRules>>(() => getRules({ entries: [entry.value] }));

const entryTypeOptions = computed<{ title: string; value: ShowEntryType }[]>(() => [
  { title: t('showEntry.type.season'), value: ShowEntryType.Season },
  { title: t('showEntry.type.tv_special'), value: ShowEntryType.TvSpecial },
  { title: t('showEntry.type.movie'), value: ShowEntryType.Movie },
]);

/** Whether the entry has as many links as the backend takes, so no more can be added. */
const isLinkLimitReached = computed<boolean>(() => (entry.value.links?.length ?? 0) >= SHOW_ENTRY_REQUEST_LIMITS.links);

/**
 * Gives a link row a key that stays the same while the user edits it.
 * @param link - The link.
 * @returns The backend id for a saved link, otherwise a key of its own.
 */
const getLinkKey = (link: ShowEntryLinkFormData): string => {
  return link.id ? `link-${link.id}` : getUnsavedRowKey(link);
};

/**
 * Gives a link's address when it is a valid web address, so the open button never opens a half-typed one.
 * @param link - The link.
 * @returns The address, or null when it isn't one yet.
 */
const getValidUrl = (link: ShowEntryLinkFormData): string | null => {
  const url = link.url.trim();

  return url && urlRule(url) === true ? url : null;
};

/**
 * Lists the tags of the entry's links, pending ones too, so a guess reuses a new tag instead of making it again.
 * @returns The tags.
 */
const getUsedTags = (): Tag[] => (entry.value.links ?? []).flatMap((link) => link.tags);

/**
 * Adds a link at the end of the entry's links.
 * @param url - The link's address, empty for one the user types in.
 * @param tag - The link's tag, or null for none.
 * @returns Nothing.
 */
const addLink = (url = '', tag: Tag | null = null): void => {
  (entry.value.links ??= []).push({ id: 0, url, tag_ids: [], tags: tag ? [tag] : [] });
};

/**
 * Removes a link. It is gone from the backend once the show is saved.
 * @param index - The link's place in the entry's links.
 * @returns Nothing.
 */
const removeLink = (index: number): void => {
  entry.value.links?.splice(index, 1);
};

/**
 * Searches an anime site, starting from the show's title, and adds the picked anime's page as a link with the site's
 * tag. The entry's name stays out: the sites name seasons their own way, so "Season 2" often finds nothing.
 * @param source - The site.
 * @returns Nothing.
 */
const addLinkFromSearch = async (source: AnimeSearchSource): Promise<void> => {
  const anime = await dialog.showDialog<AnimeSearchResult, Pick<AnimeSearchDialogProps, 'source' | 'initialSearch'>>({
    component: AnimeSearchDialog,
    props: { source, initialSearch: showTitle },
  });

  if (anime) {
    addLink(anime.url, await guessLinkTag(anime.url, getUsedTags()));
  }
};

/**
 * Opens a link in a new tab.
 * @param url - The link's valid address.
 * @returns Nothing.
 */
const openUrl = (url: string): void => {
  window.open(url, '_blank', 'noopener');
};
</script>

<template>
  <v-row>
    <v-col cols="12">
      <v-text-field v-model="entry.name" :label="t('show.entryName')" :rules="rules.name" class="required" />
    </v-col>
    <v-col cols="12">
      <v-select
        v-model="entry.type"
        :items="entryTypeOptions"
        :label="t('show.entryType')"
        :rules="rules.type"
        class="required"
        item-title="title"
        item-value="value"
      />
    </v-col>
    <v-col class="d-flex ga-2 align-center" cols="12">
      <v-icon
        icon="mdi-help-circle"
        v-tooltip:bottom="t('show.entryLinksHint', { max: SHOW_ENTRY_REQUEST_LIMITS.links })"
      />
      <span>{{ t('show.entryLinks') }}</span>
    </v-col>
    <v-col cols="12">
      <form-item-list :has-items="(entry.links?.length ?? 0) > 0">
        <v-row v-for="(link, index) in entry.links" align="start" :key="getLinkKey(link)">
          <v-col cols="4">
            <tag-autocomplete
              v-model="link.tags"
              :label="t('show.entryLinkTag')"
              :rules="rules.linkTag"
              :type="TagType.ShowEntryLink"
              class="required"
            />
          </v-col>
          <v-col class="d-flex ga-2 align-center" cols="8">
            <v-text-field
              v-model="link.url"
              :label="t('show.entryLinkUrl')"
              :rules="rules.linkUrl"
              class="required"
              @blur="void fillMissingLinkTag(link, getUsedTags())"
            />
            <v-btn
              :disabled="!getValidUrl(link)"
              icon="mdi-open-in-new"
              size="x-small"
              @click="openUrl(link.url.trim())"
              v-tooltip:bottom="
                t('show.openEntryUrl', { site: getValidUrl(link) ? getWebsiteHostname(link.url.trim()) : '' })
              "
            />
            <v-btn
              color="error"
              icon="mdi-trash-can"
              size="x-small"
              @click="removeLink(index)"
              v-tooltip:bottom="t('show.removeEntryLink')"
            />
          </v-col>
        </v-row>

        <template #actions>
          <v-btn :disabled="isLinkLimitReached" prepend-icon="mdi-plus" size="small" variant="text" @click="addLink()">
            {{ t('show.addEntryLink') }}
          </v-btn>
          <v-btn
            v-for="source in Object.values(AnimeSearchSource)"
            :disabled="isLinkLimitReached"
            prepend-icon="mdi-magnify"
            size="small"
            variant="text"
            @click="void addLinkFromSearch(source)"
            :key="source"
          >
            {{ t(`${source}.searchTitle`) }}
          </v-btn>
        </template>
      </form-item-list>
    </v-col>
  </v-row>
</template>
