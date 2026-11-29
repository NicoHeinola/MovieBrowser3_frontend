import type { ShowUiFormData } from './ShowUiFormData';
import { SHOW_REQUEST_LIMITS } from '@/interfaces/api/requests/showRequestLimits';
import { i18n } from '@/plugins/i18n';
import { maxLengthRule } from '@/rules/maxLengthRule';
import { urlRule } from '@/rules/urlRule';
import { isYouTubeUrl } from '@/utils/common/youtube/isYouTubeUrl';

export const getRules = (_formData: ShowUiFormData | null) => {
  return {
    bannerUrl: [(value: string) => urlRule(value), maxLengthRule(SHOW_REQUEST_LIMITS.banner_url)],
    cardImageUrl: [(value: string) => urlRule(value), maxLengthRule(SHOW_REQUEST_LIMITS.card_image_url)],
    previewUrl: [
      (value: string) => !value || urlRule(value),
      (value: string) => !value || isYouTubeUrl(value) || i18n.global.t('rules.invalidYouTubeUrl'),
      maxLengthRule(SHOW_REQUEST_LIMITS.preview_url),
    ],
  };
};
