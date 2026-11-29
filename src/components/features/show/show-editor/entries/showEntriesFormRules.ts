import type { ShowEntriesFormData } from './ShowEntriesFormData';
import type { Tag } from '@/interfaces/api/models/Tag';
import { EPISODE_REQUEST_LIMITS } from '@/interfaces/api/requests/episodeRequestLimits';
import { SHOW_ENTRY_REQUEST_LIMITS } from '@/interfaces/api/requests/showEntryRequestLimits';
import { i18n } from '@/plugins/i18n';
import { maxLengthRule } from '@/rules/maxLengthRule';
import { requiredRule } from '@/rules/requiredRule';
import { urlRule } from '@/rules/urlRule';

export const getRules = (_formData: ShowEntriesFormData | null) => {
  return {
    name: [(value: string) => requiredRule(value.trim()), maxLengthRule(SHOW_ENTRY_REQUEST_LIMITS.name)],
    type: [(value: string) => requiredRule(value.trim())],
    // The link's one tag, such as "Trailer"
    linkTag: [(value: Tag | null) => value !== null || i18n.global.t('common.required')],
    linkUrl: [
      (value: string) => requiredRule(value.trim()),
      (value: string) => urlRule(value.trim()),
      maxLengthRule(SHOW_ENTRY_REQUEST_LIMITS.link.url),
    ],
    episodeName: [(value: string) => requiredRule(value.trim()), maxLengthRule(EPISODE_REQUEST_LIMITS.name)],
    episodeFile: [],
  };
};
