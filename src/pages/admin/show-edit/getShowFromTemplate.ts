import type { ShowDraft } from '@/components/show/show-editor';
import type { ShowTemplate } from '@/interfaces/api/models/ShowTemplate';
import type { Tag } from '@/interfaces/api/models/Tag';

import { capitalizeFirstLetter } from '@/utils/common/string/capitalizeFirstLetter';
import { createPendingTag } from '@/utils/tag/createPendingTag';
import { createEmptyShow } from './createEmptyShow';

/**
 * Builds a new show's draft from a show template: an empty new show with the template's titles (the first as
 * primary), categories, images and description. A genre without a category becomes a new, pending category, with its
 * first letter in uppercase. Its seasons and episodes are left to the user, so it keeps the empty
 * show's one season, which links to the template's page (such as its MyAnimeList page). Nothing in it exists on the
 * backend yet, so every item is created on save.
 * @param template - The template.
 * @returns The draft.
 */
export const getShowFromTemplate = (template: ShowTemplate): ShowDraft => {
  const show = createEmptyShow();
  const newTags: Tag[] = [];

  for (const genre of template.unmatched_genres) {
    const name = capitalizeFirstLetter(genre);

    newTags.push(createPendingTag(name, newTags));
  }

  return {
    ...show,
    // A template without titles keeps the empty show's one empty title
    titles:
      template.titles.length > 0
        ? template.titles.map((title, index) => ({ title, is_primary: index === 0 }))
        : show.titles,
    description: template.description ?? '',
    banner_url: template.banner_url ?? '',
    card_image_url: template.card_image_url ?? '',
    preview_url: template.preview_url,
    tags: [...template.tags, ...newTags],
    // The page the show was filled in from describes its first season, so that season links to it
    entries: show.entries?.map((entry, index) =>
      index === 0 ? { ...entry, links: [{ id: 0, url: template.source_url, tag_ids: [], tags: [] }] } : entry,
    ),
  } as ShowDraft;
};
