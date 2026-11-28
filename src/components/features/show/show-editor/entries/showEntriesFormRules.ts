import type { ShowEntriesFormData } from './ShowEntriesFormData';
import type { Tag } from '@/interfaces/api/models/Tag';
import { i18n } from '@/plugins/i18n';
import { requiredRule } from '@/rules/requiredRule';
import { urlRule } from '@/rules/urlRule';

export const getRules = (_formData: ShowEntriesFormData | null) => {
  return {
    name: [(value: string) => requiredRule(value.trim())],
    type: [(value: string) => requiredRule(value.trim())],
    // The link's one tag, such as "Trailer"
    linkTag: [(value: Tag | null) => value !== null || i18n.global.t('common.required')],
    linkUrl: [(value: string) => requiredRule(value.trim()), (value: string) => urlRule(value.trim())],
    episodeName: [(value: string) => requiredRule(value.trim())],
    episodeFile: [],
  };
};
