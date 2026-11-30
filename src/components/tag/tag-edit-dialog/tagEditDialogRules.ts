import type { TagType } from '@/enums/tag/TagType';
import type { Tag } from '@/interfaces/api/models/Tag';
import { TAG_REQUEST_LIMITS } from '@/interfaces/api/requests/tagRequestLimits';
import { i18n } from '@/plugins/i18n';
import { maxLengthRule } from '@/rules/maxLengthRule';
import { requiredRule } from '@/rules/requiredRule';
import { getTagTextKey } from '@/utils/tag/getTagTextKey';
import { isTagNameTaken } from '@/utils/tag/isTagNameTaken';

/**
 * Builds the tag form rules, mirroring the backend limits and its unique names.
 * @param type - The tag type, for the words of the messages.
 * @param tags - Every tag of the edited tag's type.
 * @param tagId - The edited tag, which may keep its own name. Undefined for a new one.
 * @returns The rules per field.
 */
export const getRules = (type: TagType, tags: Tag[], tagId?: number) => {
  return {
    name: [
      (value: string) => requiredRule((value ?? '').trim()),
      maxLengthRule(TAG_REQUEST_LIMITS.name),
      (value: string) =>
        !isTagNameTaken(value ?? '', tags, tagId) ||
        i18n.global.t(getTagTextKey(type, 'nameTaken'), { name: value.trim() }),
    ],
    icon: [maxLengthRule(TAG_REQUEST_LIMITS.icon)],
  };
};
