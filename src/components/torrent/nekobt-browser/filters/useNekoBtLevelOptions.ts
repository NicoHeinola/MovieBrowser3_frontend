import type { SearchFilterOption } from '@/interfaces/common/search/SearchFilterOption';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { NekoBtLevel } from '@/enums/torrent/NekoBtLevel';
import { NEKOBT_BADGE_STYLES } from '../badges/nekoBtBadgeStyles';

/**
 * Provides one chip per nekoBT level, in its badge color.
 * @returns The options.
 */
export const useNekoBtLevelOptions = () => {
  const { t } = useI18n();

  return {
    options: computed<SearchFilterOption[]>(() =>
      Object.values(NekoBtLevel).map((level) => ({
        value: level,
        text: t(`torrents.level.${level}`),
        color: NEKOBT_BADGE_STYLES.levelColors[level],
      })),
    ),
  };
};
