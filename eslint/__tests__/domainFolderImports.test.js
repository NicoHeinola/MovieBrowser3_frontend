import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import { domainFolderImports } from '../domainFolderImports.js';

const linter = new Linter({ configType: 'flat' });

/**
 * Tells whether the patterns block an import, as `no-restricted-imports` runs them.
 * @param code - One import statement.
 * @returns Whether the rule reports it.
 */
const isBlocked = (code) =>
  linter
    .verify(code, [
      {
        languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
        rules: { 'no-restricted-imports': ['error', { patterns: domainFolderImports }] },
      },
    ])
    .some(({ ruleId }) => ruleId === 'no-restricted-imports');

describe('domainFolderImports', () => {
  it.each([
    '@/utils/show/getPrimaryTitle',
    '@/composables/show/useShowPlayback',
    '@/data/show/showSortOptions',
    '@/enums/show/showQueryKey',
    '@/interfaces/show/ShowSearchFilters',
    '@/services/show/showService',
    '@/stores/auth/useAuthStore',
    '@/components/show/show-card',
    '@/components/app/some-part',
    // A domain whose name starts with `common` is still a domain.
    '@/utils/commonplace/x',
    '@/components/commonplace/x',
  ])('blocks the domain folder %s', (source) => {
    expect(isBlocked(`import { x } from '${source}';`)).toBe(true);
  });

  it.each([
    '@/utils/common/clone/deepClone',
    '@/composables/common/api/useAPIQuery',
    '@/enums/common/api/ApiErrorCode',
    '@/interfaces/common/search/SortOption',
    '@/interfaces/api/models/Show',
    '@/components/common/base-dialog',
    '@/plugins/i18n',
    '@/rules/requiredRule',
  ])('allows %s', (source) => {
    expect(isBlocked(`import { x } from '${source}';`)).toBe(false);
  });

  it.each([
    "import { useDialog, type DialogComponentProps } from '@/components/app/dialog-provider';",
    "import { useSnackbar } from '@/components/app/snackbar-provider';",
    "import type { SnackbarColor } from '@/components/app/snackbar-provider';",
  ])('allows the app frame names that common code uses: %s', (code) => {
    expect(isBlocked(code)).toBe(false);
  });

  it.each([
    "import { DialogProvider } from '@/components/app/dialog-provider';",
    "import { SnackbarProvider } from '@/components/app/snackbar-provider';",
  ])('blocks the rest of the app frame: %s', (code) => {
    expect(isBlocked(code)).toBe(true);
  });

  it('allows only the height from the top navigation', () => {
    expect(isBlocked("import { TOP_NAVIGATION_HEIGHT } from '@/components/app/top-navigation';")).toBe(false);
    expect(isBlocked("import { TopNavigation } from '@/components/app/top-navigation';")).toBe(true);
    expect(isBlocked("import * as navigation from '@/components/app/top-navigation';")).toBe(true);
  });
});
