import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';
import { useQueryClient } from '@tanstack/vue-query';

import { TagQueryKey } from '@/enums/tag/tagQueryKey';
import { tagService } from '@/services/tag/tagService';
import { getQueryKeyFilter } from '@/utils/common/query/getQueryKeyFilter';
import { isPendingTag } from '@/utils/tag/isPendingTag';

/**
 * Saves the tags a form only holds as pending (see `createPendingTag`), so a tag is only created once the thing using
 * it is saved.
 * @returns `createPendingTags`.
 */
export const useCreatePendingTags = () => {
  const queryClient = useQueryClient();

  /**
   * Creates every pending tag in the lists, once per name (ignoring case), and puts the saved tag in its place. The
   * lists change in place as each tag is created. So after a failure, a retry only creates the tags that are left.
   * @param type - What the tags go on.
   * @param tagLists - The tag lists of the form, such as one per link.
   * @returns Nothing.
   */
  const createPendingTags = async (type: TagType, tagLists: Tag[][]): Promise<void> => {
    const createdTags = new Map<string, Tag>();

    try {
      for (const tags of tagLists) {
        for (const [index, tag] of tags.entries()) {
          if (!isPendingTag(tag)) {
            continue;
          }

          // Two lists can hold the same new tag: the second one gets the tag that the first one created
          const nameKey = tag.name.toLowerCase();
          const savedTag =
            createdTags.get(nameKey) ?? (await tagService.create({ type, name: tag.name, icon: tag.icon }));

          createdTags.set(nameKey, savedTag);
          tags[index] = savedTag;
        }
      }
    } finally {
      // The tag lists and their counts now miss the new tags
      if (createdTags.size > 0) {
        await queryClient.invalidateQueries(getQueryKeyFilter(TagQueryKey));
      }
    }
  };

  return {
    createPendingTags,
  };
};
