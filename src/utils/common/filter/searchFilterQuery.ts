import type { ChipsFilterValue } from '@/interfaces/common/search/ChipsFilterValue';
import type { RangeFilterValue } from '@/interfaces/common/search/RangeFilterValue';
import type { SearchFilterDefinition } from '@/interfaces/common/search/SearchFilterDefinition';
import type { SearchFilterValue } from '@/interfaces/common/search/SearchFilterValue';
import type { LocationQuery, LocationQueryRaw } from 'vue-router';

import { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import { getQueryNumber } from '@/utils/common/route/getQueryNumber';
import { getQueryString } from '@/utils/common/route/getQueryString';
import { getQueryStrings } from '@/utils/common/route/getQueryStrings';

/**
 * Checks whether two lists hold the same values, in any order.
 * @param values - The first list.
 * @param otherValues - The second list.
 * @returns Whether the lists match.
 */
const hasSameValues = (values: string[], otherValues: string[]): boolean =>
  values.length === otherValues.length && values.every((value) => otherValues.includes(value));

/**
 * Names the URL query params of a filter by their role. Every function here takes the names from this one place.
 * @param param - The filter's base param.
 * @returns The range bounds' params and the excluded chips' param.
 */
const getParamNames = (param: string) => ({
  min: `${param}_min`,
  max: `${param}_max`,
  exclude: `exclude_${param}`,
});

/**
 * Writes one filter as URL query params.
 * @param definition - The filter.
 * @param value - The filter's value.
 * @param defaultValue - The filter's default value.
 * @returns The query params, empty when the value equals the default.
 */
const write = (
  definition: SearchFilterDefinition,
  value: SearchFilterValue,
  defaultValue: SearchFilterValue,
): LocationQueryRaw => {
  const { param } = definition;

  if (definition.type === SearchFilterType.Switch) {
    return value === defaultValue ? {} : { [param]: String(value) };
  }

  if (definition.type === SearchFilterType.Choice) {
    return value === defaultValue ? {} : { [param]: value as string };
  }

  if (definition.type === SearchFilterType.Range) {
    const { min, max } = value as RangeFilterValue;
    const defaults = defaultValue as RangeFilterValue;
    const names = getParamNames(param);

    return min === defaults.min && max === defaults.max
      ? {}
      : {
          [names.min]: min === null ? undefined : String(min),
          [names.max]: max === null ? undefined : String(max),
        };
  }

  const { included, excluded } = value as ChipsFilterValue;
  const defaults = defaultValue as ChipsFilterValue;

  if (hasSameValues(included, defaults.included) && hasSameValues(excluded, defaults.excluded)) {
    return {};
  }

  // An empty param keeps a cleared default cleared, because a missing param means the default.
  if (included.length === 0 && excluded.length === 0) {
    return { [param]: '' };
  }

  return {
    ...(included.length > 0 && { [param]: included }),
    ...(excluded.length > 0 && { [getParamNames(param).exclude]: excluded }),
  };
};

/**
 * Reads one filter from URL query params.
 * @param definition - The filter.
 * @param query - The route query.
 * @param defaultValue - The filter's default value.
 * @returns The filter's value.
 */
const read = (
  definition: SearchFilterDefinition,
  query: LocationQuery,
  defaultValue: SearchFilterValue,
): SearchFilterValue => {
  const { param } = definition;

  if (definition.type === SearchFilterType.Switch) {
    const value = getQueryString(query[param]);
    return value === undefined ? defaultValue : value === 'true';
  }

  if (definition.type === SearchFilterType.Choice) {
    return getQueryString(query[param]) ?? defaultValue;
  }

  if (definition.type === SearchFilterType.Range) {
    const names = getParamNames(param);

    // With neither param, the user has not changed the filter.
    if (!(names.min in query) && !(names.max in query)) {
      return defaultValue;
    }

    return { min: getQueryNumber(query[names.min]), max: getQueryNumber(query[names.max]) };
  }

  const excludeParam = getParamNames(param).exclude;

  // Either param means the URL holds the whole filter. With neither, the user has not changed it.
  if (!(param in query) && !(excludeParam in query)) {
    return defaultValue;
  }

  return { included: getQueryStrings(query[param]), excluded: getQueryStrings(query[excludeParam]) };
};

/**
 * Lists the URL query params one filter can write.
 * @param definition - The filter.
 * @returns The params.
 */
const params = (definition: SearchFilterDefinition): string[] => {
  const { param } = definition;
  const names = getParamNames(param);

  if (definition.type === SearchFilterType.Range) {
    return [names.min, names.max];
  }

  if (definition.type === SearchFilterType.Chips) {
    return [param, names.exclude];
  }

  return [param];
};

/** Reads and writes one search filter in the URL query. */
export const searchFilterQuery = {
  write,
  read,
  params,
};
