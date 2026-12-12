import type { OutsideTorrentSiteOption } from './OutsideTorrentSiteOption';
import type { SearchFilterOption } from '@/interfaces/common/search/SearchFilterOption';

import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

/**
 * A site filter's options as filter chips, translated.
 * @param siteOptions - The filter's options.
 * @returns `options`, one chip per option with its icon.
 */
export const useOutsideTorrentFilterOptions = (siteOptions: OutsideTorrentSiteOption[]) => {
  const { t } = useI18n();

  const options = computed<SearchFilterOption[]>(() =>
    siteOptions.map((option) => ({ value: option.value, text: t(option.titleKey), icon: option.icon })),
  );

  return { options };
};
