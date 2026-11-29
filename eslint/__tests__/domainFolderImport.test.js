import { describe, expect, it } from 'vitest';

import { domainFolderImport } from '../domainFolderImport.js';

/** Tells whether the pattern blocks an import source, as `no-restricted-imports` matches it. */
const isBlocked = (source) => new RegExp(domainFolderImport.regex, 'u').test(source);

describe('domainFolderImport', () => {
  it.each([
    '@/utils/show/getPrimaryTitle',
    '@/composables/show/useShowPlayback',
    '@/data/show/showSortOptions',
    '@/enums/show/showQueryKey',
    '@/interfaces/show/ShowSearchFilters',
    '@/services/show/showService',
    '@/stores/auth/useAuthStore',
    '@/components/features/show/show-card',
    '@/components/features',
    // A domain whose name starts with `common` is still a domain.
    '@/utils/commonplace/x',
  ])('blocks the domain folder %s', (source) => {
    expect(isBlocked(source)).toBe(true);
  });

  it.each([
    '@/utils/common/clone/deepClone',
    '@/composables/common/api/useAPIQuery',
    '@/enums/common/api/ApiErrorCode',
    '@/interfaces/common/search/SortOption',
    '@/interfaces/api/models/Show',
    '@/components/common/base-dialog',
    '@/components/layouts/dialog-provider',
    '@/plugins/i18n',
    '@/rules/requiredRule',
  ])('allows %s', (source) => {
    expect(isBlocked(source)).toBe(false);
  });
});
