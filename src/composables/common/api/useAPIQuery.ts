import type { UseQueryOptions } from '@tanstack/vue-query';

import { useQuery } from '@tanstack/vue-query';
import { watch } from 'vue';
import { useCommonSnackbar } from '../snackbar/useCommonSnackbar';

/** How `useAPIQuery` reports a failure. */
export interface APIQueryOptions {
  /** Shows no snackbar, for a read the user didn't ask for, such as a badge's count. */
  isSilent?: boolean;
}

/**
 * A query whose failure shows in a snackbar.
 * @param options - The query.
 * @param apiOptions - How a failure is reported.
 * @returns The query.
 */
export const useAPIQuery = <TData = unknown>(options: UseQueryOptions<TData>, apiOptions: APIQueryOptions = {}) => {
  const { showAPIErrorSnackbar } = useCommonSnackbar();

  const query = useQuery<TData>(options);

  watch(query.error, (error) => {
    if (error && !apiOptions.isSilent) {
      showAPIErrorSnackbar(error);
    }
  });

  return query;
};
