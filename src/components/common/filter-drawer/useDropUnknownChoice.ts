import type { SearchFilterOption } from '@/interfaces/common/search/SearchFilterOption';
import type { ComputedRef, Ref } from 'vue';
import { watch } from 'vue';

/**
 * Picks the empty value when no option offers the picked one, such as a value from an old URL or a removed option. It
 * would filter with nothing shown as picked. The empty value may have no option of its own.
 * @param value - The picked value.
 * @param options - The filter's options. Nothing is dropped while there are none.
 * @param emptyValue - The value that filters nothing.
 * @returns void
 */
export const useDropUnknownChoice = (
  value: Ref<string>,
  options: ComputedRef<SearchFilterOption[]>,
  emptyValue: string,
): void => {
  watch(
    options,
    (currentOptions) => {
      const isKnown = currentOptions.some((option) => option.value === value.value);
      if (currentOptions.length > 0 && !isKnown && value.value !== emptyValue) {
        value.value = emptyValue;
      }
    },
    { immediate: true },
  );
};
