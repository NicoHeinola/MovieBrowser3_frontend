import type { ChipsFilterValue } from './ChipsFilterValue';
import type { SearchFilterOption } from './SearchFilterOption';
import type { SearchFilterType } from '@/enums/common/search/SearchFilterType';
import type { ComputedRef, Ref } from 'vue';

/** The settings every filter has. */
interface BaseFilterDefinition<TKey extends string> {
  /** Field of the filter in the domain's filters. */
  key: TKey;
  /** URL query param. A chips filter keeps its excluded values in `exclude_<param>`. */
  param: string;
  /** i18n key of the section title. */
  title: string;
  /** The section subtitle, with one word highlighted for including and one for excluding. */
  hint?: {
    /** i18n key of the subtitle. */
    keypath: string;
    /** Placeholder of the include word, which is also its key under `filter`. */
    include: string;
    /** Placeholder of the exclude word, which is also its key under `filter`. */
    exclude: string;
  };
}

/** A group of chips that each include, exclude or ignore one value. */
interface ChipsFilterDefinition<TKey extends string> extends BaseFilterDefinition<TKey> {
  type: SearchFilterType.Chips;
  /** Backend params of the included and excluded values, or a function for a backend that takes another shape. */
  api: { include: string; exclude: string } | ((value: ChipsFilterValue) => Record<string, string | string[]>);
  /** Composable that provides the chips. Selected values without a chip are dropped once the options have loaded. */
  useOptions: () => {
    options: ComputedRef<SearchFilterOption[]>;
    /** Whether the options are still loading. Leave it out for options that are known right away. */
    isPending?: Ref<boolean>;
  };
  /** i18n key of the text shown when there are no options. */
  emptyText?: string;
}

/** An on/off switch. */
interface SwitchFilterDefinition<TKey extends string> extends BaseFilterDefinition<TKey> {
  type: SearchFilterType.Switch;
  /** Backend params sent while the switch is on. */
  api: Record<string, string>;
  /** i18n key of the switch label. */
  label: string;
}

/** A minimum and maximum number. */
interface RangeFilterDefinition<TKey extends string> extends BaseFilterDefinition<TKey> {
  type: SearchFilterType.Range;
  /** Backend params of the minimum and maximum, sent while the bound is set. */
  api: { min: string; max: string };
  /** i18n key of the minimum field label. */
  minLabel: string;
  /** i18n key of the maximum field label. */
  maxLabel: string;
}

/**
 * One value picked from a group of chips, or from a searchable list. Clicking the picked chip again or clearing the list
 * unpicks it, which picks `emptyValue`, the value that filters nothing. The empty value may have an option of its own,
 * such as "Everything", or none.
 */
interface ChoiceFilterDefinition<TKey extends string> extends BaseFilterDefinition<TKey> {
  type: SearchFilterType.Choice;
  /**
   * Backend param of the picked value, left out while the empty value is picked. A function builds the params of a
   * value the backend takes in another shape, such as "this season" as a season and a year.
   */
  api: string | ((value: string) => Record<string, string>);
  /** The value that filters nothing, which clearing the filters and unpicking an option pick. */
  emptyValue: string;
  /** Composable that provides the options. */
  useOptions: () => {
    options: ComputedRef<SearchFilterOption[]>;
  };
  /** Shows the options in a searchable list instead of chips, for more options than chips can show. */
  list?: {
    /** i18n key of the text shown while nothing is picked. */
    placeholder: string;
  };
}

/** One search filter: how it is stored in the URL, sent to the backend and shown in the filter drawer. */
export type SearchFilterDefinition<TKey extends string = string> =
  | ChipsFilterDefinition<TKey>
  | SwitchFilterDefinition<TKey>
  | RangeFilterDefinition<TKey>
  | ChoiceFilterDefinition<TKey>;
