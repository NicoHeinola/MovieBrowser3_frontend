import type { Tag } from '@/interfaces/api/models/Tag';

import { i18n } from '@/plugins/i18n';
import { maxLengthRule } from '@/rules/maxLengthRule';
import { requiredRule } from '@/rules/requiredRule';
import { urlRule } from '@/rules/urlRule';
import { normalizeWebsiteUrl } from '@/utils/website/url/normalizeWebsiteUrl';

/**
 * Builds the website form rules, mirroring the backend limits.
 * @returns The rules per field.
 */
export const getRules = () => {
  return {
    url: [requiredRule, (value: string) => urlRule(normalizeWebsiteUrl(value)), maxLengthRule(2048)],
    title: [maxLengthRule(255)],
    description: [maxLengthRule(5000)],
    tags: [(value: Tag[]) => value.length <= 50 || i18n.global.t('rules.maxTags')],
    mdiIcon: [requiredRule],
    imageUrl: [requiredRule, urlRule, maxLengthRule(255)],
  };
};
