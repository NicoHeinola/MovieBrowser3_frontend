import type { Tag } from '@/interfaces/api/models/Tag';
import { i18n } from '@/plugins/i18n';

export const getRules = () => {
  return {
    tag: [(value: Tag | null) => value !== null || i18n.global.t('common.required')],
    description: [],
  };
};
