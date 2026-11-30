import type { UserSearchFilters } from './UserSearchFilters';
import type { User } from '@/interfaces/api/models/User';

import { usePaginatedSearch } from '@/composables/common/search/usePaginatedSearch';
import { userService } from '@/services/user/userService';
import { createSearchFilters } from '@/utils/common/filter/createSearchFilters';
import { UserQueryKey } from './userQueryKey';
import { userSearchFilterDefinitions } from './userSearchFilterDefinitions';
import { userSortOptions } from './userSortOptions';

/**
 * Debounced, paginated user search for the Users tab of the Settings page, kept in the URL query.
 *
 * @returns The search input, filter, sort and page refs, the query, and the users.
 */
export const useUserSearch = () => {
  const { routeQuery, ...filterOptions } = createSearchFilters<UserSearchFilters>(
    userSearchFilterDefinitions,
    'username',
  );

  const { items, ...search } = usePaginatedSearch<User, UserSearchFilters>({
    queryKey: UserQueryKey.AdminUsers,
    list: userService.list,
    ...filterOptions,
    defaultSort: userSortOptions[0].value,
    pageSize: 25,
    routeQuery: {
      ...routeQuery,
      sortValues: userSortOptions.map((option) => option.value),
    },
  });

  return {
    ...search,
    users: items,
  };
};
