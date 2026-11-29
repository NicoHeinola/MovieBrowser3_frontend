import type { Tag } from '@/interfaces/api/models/Tag';
import { TAG_REQUEST_LIMITS } from '@/interfaces/api/requests/tagRequestLimits';
import { i18n } from '@/plugins/i18n';
import { maxLengthRule } from '@/rules/maxLengthRule';
import { requiredRule } from '@/rules/requiredRule';
import { isTagNameTaken } from './isTagNameTaken';

/**
 * Builds the tag form rules, mirroring the backend limits and its unique names.
 * @param tags - Every tag of the new tag's type.
 * @returns The rules per field.
 */
export const getRules = (tags: Tag[]) => {
  return {
    name: [
      (value: string) => requiredRule((value ?? '').trim()),
      maxLengthRule(TAG_REQUEST_LIMITS.name),
      (value: string) => !isTagNameTaken(value ?? '', tags) || i18n.global.t('tag.nameTaken', { name: value.trim() }),
    ],
  };
};
