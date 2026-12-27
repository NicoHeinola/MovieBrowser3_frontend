import type { ShowEntryLink } from '@/interfaces/api/models/ShowEntryLink';
import type { Tag } from '@/interfaces/api/models/Tag';
import type { PaginatedResponse } from '@/interfaces/api/responses/PaginatedResponse';
import { useQueryClient } from '@tanstack/vue-query';

import { TagQueryKey } from '@/enums/tag/tagQueryKey';
import { TagType } from '@/enums/tag/TagType';
import { urlRule } from '@/rules/urlRule';
import { tagService } from '@/services/tag/tagService';
import { capitalizeFirstLetter } from '@/utils/common/string/capitalizeFirstLetter';
import { createPendingTag } from '@/utils/tag/createPendingTag';
import { isPendingTag } from '@/utils/tag/isPendingTag';

/** The tag a link to a site gets: its name, and other names the user may have given that tag. */
interface SiteTag {
  name: string;
  aliases: string[];
}

/** The tags of well-known sites, by hostname without `www.`. Other sites get a name from their address. */
const SITE_TAGS: Record<string, SiteTag> = {
  'myanimelist.net': { name: 'MyAnimeList', aliases: ['MAL'] },
  'anilist.co': { name: 'AniList', aliases: [] },
  'tvmaze.com': { name: 'TVmaze', aliases: [] },
  'imdb.com': { name: 'IMDb', aliases: [] },
  'nekobt.to': { name: 'nekoBT', aliases: [] },
  'youtube.com': { name: 'YouTube', aliases: [] },
  'youtu.be': { name: 'YouTube', aliases: [] },
};

/**
 * Makes a tag name comparable: lower case, letters and digits only. "MyAnimeList (MAL)" becomes "myanimelistmal".
 * @param name - The tag name.
 * @returns The comparable name.
 */
const getNameKey = (name: string): string => name.toLowerCase().replaceAll(/[^\p{L}\p{N}]/gu, '');

/**
 * Finds the tag of the site that a link points to.
 * @param url - The link's address.
 * @returns The site's tag, or null when the address is not a valid web address. An unknown site is named after its
 * address: "anidb.net" becomes "Anidb".
 */
const getSiteTag = (url: string): SiteTag | null => {
  const trimmedUrl = url.trim();

  if (urlRule(trimmedUrl) !== true) {
    return null;
  }

  const hostname = new URL(trimmedUrl).hostname.replace(/^www\./i, '').toLowerCase();

  const labels = hostname.split('.');
  const siteLabel = labels.at(-2) ?? labels[0] ?? hostname;

  return SITE_TAGS[hostname] ?? { name: capitalizeFirstLetter(siteLabel), aliases: [] };
};

/**
 * Finds the tag that names a site: exactly its name or another name it has, else a name that starts with its name,
 * such as "MyAnimeList (MAL)".
 * @param tags - The tags to search.
 * @param siteTag - The site's tag.
 * @returns The tag, or undefined when no tag names the site.
 */
const findSiteTag = (tags: Tag[], siteTag: SiteTag): Tag | undefined => {
  for (const name of [siteTag.name, ...siteTag.aliases]) {
    const match = tags.find((tag) => getNameKey(tag.name) === getNameKey(name));

    if (match) {
      return match;
    }
  }

  return tags.find((tag) => getNameKey(tag.name).startsWith(getNameKey(siteTag.name)));
};

/**
 * Guesses a link's tag from the site it points to, for the entry form's links and for a show filled in from another
 * page. The guess can be wrong; the user can still pick another tag.
 * @returns `guessLinkTag` and `fillMissingLinkTag`.
 */
export const useLinkTagGuess = () => {
  const queryClient = useQueryClient();

  /**
   * Finds a saved link tag, or one the form already uses, that names the link's site. Otherwise it makes a new pending
   * tag with the site's name, as when the user types the name in the tag field.
   * @param url - The link's address.
   * @param usedTags - The link tags the form already uses, pending ones too.
   * @returns The tag, or null for an address that is not valid or when the saved tags failed to load. A new tag could
   * then clash with a saved one.
   */
  const guessLinkTag = async (url: string, usedTags: Tag[]): Promise<Tag | null> => {
    const siteTag = getSiteTag(url);

    if (!siteTag) {
      return null;
    }

    let savedTags: PaginatedResponse<Tag>;

    try {
      // The tag fields load the same list, so a fresh copy comes from the cache. A rename or a delete in the tags tab
      // invalidates it, so it is fetched again.
      savedTags = await queryClient.fetchQuery<PaginatedResponse<Tag>>({
        queryKey: [TagQueryKey.TagAutocomplete, TagType.ShowEntryLink],
        queryFn: () => tagService.list(TagType.ShowEntryLink, { sort: 'name', page: { number: 0, size: 0 } }),
      });
    } catch {
      return null;
    }

    return (
      findSiteTag([...savedTags.data, ...usedTags], siteTag) ??
      createPendingTag(siteTag.name, usedTags.filter(isPendingTag))
    );
  };

  /**
   * Gives a link without a tag the tag of its site. A tag the user picked stays.
   * @param link - The link, which gets the tag.
   * @param usedTags - The link tags the form already uses, pending ones too.
   * @returns Nothing.
   */
  const fillMissingLinkTag = async (link: Pick<ShowEntryLink, 'url' | 'tags'>, usedTags: Tag[]): Promise<void> => {
    if ((link.tags?.length ?? 0) > 0) {
      return;
    }

    const tag = await guessLinkTag(link.url, usedTags);

    // The user may have picked a tag while the tags loaded
    if (tag && (link.tags?.length ?? 0) === 0) {
      link.tags = [tag];
    }
  };

  return {
    guessLinkTag,
    fillMissingLinkTag,
  };
};
