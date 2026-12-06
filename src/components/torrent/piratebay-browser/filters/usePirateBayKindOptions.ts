import type { SearchFilterOption } from '@/interfaces/common/search/SearchFilterOption';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { PirateBayKind } from '@/enums/torrent/PirateBayKind';

/**
 * Provides one chip per kind of video.
 * @returns The options.
 */
export const usePirateBayKindOptions = () => {
  const { t } = useI18n();

  return {
    options: computed<SearchFilterOption[]>(() =>
      Object.values(PirateBayKind).map((kind) => ({ value: kind, text: t(`torrents.piratebay.kind.${kind}`) })),
    ),
  };
};
