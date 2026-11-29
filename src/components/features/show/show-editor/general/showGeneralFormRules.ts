import type { ShowGeneralFormData } from './ShowGeneralFormData';
import { SHOW_TITLE_REQUEST_LIMITS } from '@/interfaces/api/requests/showTitleRequestLimits';
import { i18n } from '@/plugins/i18n';
import { maxLengthRule } from '@/rules/maxLengthRule';
import { requiredRule } from '@/rules/requiredRule';

export const getRules = (formData: ShowGeneralFormData | null) => {
  return {
    title: [(value: string) => requiredRule(value.trim()), maxLengthRule(SHOW_TITLE_REQUEST_LIMITS.title)],
    titles: (value: string, index: number) => {
      if (!formData?.titles) {
        return true;
      }

      for (let i = 0; i < formData.titles.length; i++) {
        if (i === index) {
          continue;
        }

        if (formData.titles[i].title.trim() === value.trim()) {
          return i18n.global.t('rules.titleUnique');
        }
      }

      return true;
    },

    description: [],
  };
};
