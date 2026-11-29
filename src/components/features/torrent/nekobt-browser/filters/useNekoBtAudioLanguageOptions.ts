import type { SearchFilterOption } from '@/interfaces/common/search/SearchFilterOption';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import { NekoBtAudioLanguage } from './NekoBtAudioLanguage';

/**
 * Provides "Any" and one chip per offered audio language, named in the app language, such as "Latin American Spanish".
 * @returns The options.
 */
export const useNekoBtAudioLanguageOptions = () => {
  const { locale, t } = useI18n();

  return {
    options: computed<SearchFilterOption[]>(() => {
      const names = new Intl.DisplayNames([locale.value], { type: 'language' });

      return [
        { value: 'any', text: t('torrents.filters.anyLanguage'), icon: 'mdi-earth' },
        ...Object.values(NekoBtAudioLanguage).map((code) => ({ value: code, text: names.of(code) ?? code })),
      ];
    }),
  };
};
