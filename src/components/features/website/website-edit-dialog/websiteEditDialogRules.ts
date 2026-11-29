import type { Tag } from '@/interfaces/api/models/Tag';
import { WEBSITE_REQUEST_LIMITS } from '@/interfaces/api/requests/websiteRequestLimits';
import { i18n } from '@/plugins/i18n';
import { maxLengthRule } from '@/rules/maxLengthRule';
import { requiredRule } from '@/rules/requiredRule';
import { urlRule } from '@/rules/urlRule';
import { normalizeWebsiteUrl } from './normalizeWebsiteUrl';

/**
 * Builds the website form rules, mirroring the backend limits.
 * @returns The rules per field.
 */
export const getRules = () => {
  return {
    url: [
      requiredRule,
      (value: string) => urlRule(normalizeWebsiteUrl(value)),
      maxLengthRule(WEBSITE_REQUEST_LIMITS.url),
    ],
    title: [maxLengthRule(WEBSITE_REQUEST_LIMITS.title)],
    description: [maxLengthRule(WEBSITE_REQUEST_LIMITS.description)],
    tags: [
      (value: Tag[]) =>
        value.length <= WEBSITE_REQUEST_LIMITS.tag_ids ||
        i18n.global.t('rules.maxTags', { max: WEBSITE_REQUEST_LIMITS.tag_ids }),
    ],
    mdiIcon: [requiredRule],
    imageUrl: [requiredRule, urlRule, maxLengthRule(WEBSITE_REQUEST_LIMITS.icon)],
  };
};
