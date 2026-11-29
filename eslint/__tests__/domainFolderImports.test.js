import { Linter } from 'eslint';
import { describe, expect, it } from 'vitest';

import { domainFolderImports } from '../domainFolderImports.js';

const linter = new Linter({ configType: 'flat' });

/**
 * Tells whether the patterns block an import, as `no-restricted-imports` runs them.
 * @param code - One import statement, in plain JavaScript.
 * @returns Whether the rule reports it.
 */
const isBlocked = (code) => {
  const messages = linter.verify(code, [
    {
      languageOptions: { ecmaVersion: 'latest', sourceType: 'module' },
      rules: { 'no-restricted-imports': ['error', { patterns: domainFolderImports }] },
    },
  ]);

  // Code that doesn't parse reports nothing, so it would pass as allowed. `import type` is TypeScript, for example.
  const parseError = messages.find(({ fatal }) => fatal);

  if (parseError) {
    throw new Error(`Cannot parse ${code}: ${parseError.message}`);
  }

  return messages.some(({ ruleId }) => ruleId === 'no-restricted-imports');
};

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
    '@/composables/common/dialog/useDialog',
    '@/data/common/layout/topNavigationHeight',
    '@/plugins/i18n',
    '@/rules/requiredRule',
  ])('allows %s', (source) => {
    expect(isBlocked(`import { x } from '${source}';`)).toBe(false);
  });

  it.each([
    "import { DialogProvider } from '@/components/app/dialog-provider';",
    "import { useDialog } from '@/components/app/dialog-provider';",
    "import { TOP_NAVIGATION_HEIGHT } from '@/components/app/top-navigation';",
  ])('blocks every import of the app frame: %s', (code) => {
    expect(isBlocked(code)).toBe(true);
  });
});
