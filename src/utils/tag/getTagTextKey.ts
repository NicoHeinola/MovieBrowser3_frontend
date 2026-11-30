import type { TagTextKey } from '@/data/tag/tagTextKeys';

import { TagType } from '@/enums/tag/TagType';

/** The i18n block that holds the texts of each tag type. Show tags are categories in the UI. */
const TAG_TEXT_BLOCKS: Record<TagType, string> = {
  [TagType.Website]: 'tag',
  [TagType.ShowEntryLink]: 'tag',
  [TagType.Show]: 'category',
};

/**
 * Gives the i18n key of a tag text in the words of the tag type, such as "category" for show tags.
 * @param type - The tag type.
 * @param key - The text.
 * @returns The i18n key.
 */
export const getTagTextKey = (type: TagType, key: TagTextKey): string => `${TAG_TEXT_BLOCKS[type]}.${key}`;
