import type { ChipsFilterValue } from '@/interfaces/common/search/ChipsFilterValue';
import type { RangeFilterValue } from '@/interfaces/common/search/RangeFilterValue';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';
import type { SearchFilterValue } from '@/interfaces/common/search/SearchFilterValue';

import { SearchFilterType } from '@/enums/common/search/SearchFilterType';

/**
 * Builds the backend `filter` params of one filter.
 * @param definition - The filter.
 * @param value - The filter's value.
 * @returns The params, empty when the filter is not active.
 */
export const getSearchFilterApiParams = (
  definition: SearchFilterDefinition,
  value: SearchFilterValue,
): Record<string, string | string[]> => {
  if (definition.type === SearchFilterType.Switch) {
    return value ? definition.api : {};
  }

  if (definition.type === SearchFilterType.Choice) {
    if (value === definition.emptyValue) {
      return {};
    }

    if (typeof definition.api === 'function') {
      return definition.api(value as string);
    }

    return { [definition.api]: value as string };
  }

  if (definition.type === SearchFilterType.Range) {
    const { min, max } = value as RangeFilterValue;

    return {
      ...(min !== null && { [definition.api.min]: String(min) }),
      ...(max !== null && { [definition.api.max]: String(max) }),
    };
  }

  const chips = value as ChipsFilterValue;

  if (typeof definition.api === 'function') {
    return definition.api(chips);
  }

  return {
    ...(chips.included.length > 0 && { [definition.api.include]: chips.included }),
    ...(chips.excluded.length > 0 && { [definition.api.exclude]: chips.excluded }),
  };
};
