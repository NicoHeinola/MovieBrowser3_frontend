import path from 'node:path';

import tsParser from '@typescript-eslint/parser';
import { RuleTester } from 'eslint';
import { describe, it } from 'vitest';

import { noStatefulImportInHelper } from '../noStatefulImportInHelper.js';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const srcDir = path.resolve(import.meta.dirname, '../../../src');

/** A helper inside a feature folder, as ESLint passes it to the rule. */
const filename = path.join(srcDir, 'components/features/website/website-edit-dialog/getWebsiteTitle.ts');

/** The layers `eslint.config.js` passes, the same as the `src/utils` boundary. */
const options = [{ layers: ['components', 'composables', 'pages', 'router', 'services', 'stores'] }];

/**
 * Builds a test case for the helper above.
 * @param {string} code - The code.
 * @param {string} [what] - The import the rule names, for an invalid case.
 * @returns {object} The case.
 */
const helperCase = (code, what) => ({
  code,
  filename,
  options,
  ...(what === undefined ? {} : { errors: [{ messageId: 'statefulImport', data: { what } }] }),
});

const ruleTester = new RuleTester({
  languageOptions: { parser: tsParser, ecmaVersion: 'latest', sourceType: 'module' },
});

ruleTester.run('no-stateful-import-in-helper', noStatefulImportInHelper, {
  valid: [
    // Its own private files, and other helpers, data, types and enums.
    helperCase("import { normalizeWebsiteUrl } from './normalizeWebsiteUrl';"),
    // A helper in a part subfolder reaching a file of another part of the same component folder.
    {
      code: "import { isEpisodeVideoFile } from '../video-files/isEpisodeVideoFile';",
      filename: path.join(srcDir, 'components/features/show/show-editor/downloads/getDownloadFileTree.ts'),
      options,
    },
    helperCase("import { formatFileSize } from '@/utils/common/file/formatFileSize';"),
    helperCase("import { i18n } from '@/plugins/i18n';"),
    helperCase("import { NekoBtLevel } from '@/enums/nekobt/NekoBtLevel';"),
    // A relative import into `src/utils` is the job of `no-relative-layer-exit`, and fine here.
    helperCase("import { formatFileSize } from '../../../../utils/common/file/formatFileSize';"),
    // Packages.
    helperCase("import { computed } from 'vue';"),
    // Type imports hold no code.
    helperCase("import type { Show } from '@/stores/show/useShowStore';"),
    helperCase("import type { DialogComponentProps } from '@/components/layouts/dialog-provider';"),
    helperCase("export type { WebsiteTitle } from './WebsiteTitle';"),
    // An export without a source.
    helperCase('export const a = 1;'),
    // A specifier that `allowed` lets through, as the filter definitions use.
    {
      code: "import { useNyaaCategoryOptions } from './useNyaaCategoryOptions';",
      filename,
      options: [{ ...options[0], allowed: String.raw`/use\w+Options$` }],
    },
  ],
  invalid: [
    helperCase("import WebsiteForm from './WebsiteForm.vue';", 'a component'),
    helperCase("import { useWebsiteSearch } from './useWebsiteSearch';", 'a composable or store'),
    helperCase("import { useAuthStore } from '@/stores/auth/useAuthStore';", 'a composable or store'),
    helperCase("import { websiteService } from '@/services/website/websiteService';", 'src/services'),
    helperCase("import router from '@/router';", 'src/router'),
    helperCase("import { SharedTooltip } from '@/components/common/shared-tooltip';", 'src/components'),
    // Another component folder by relative path counts like its `@/` form.
    helperCase("import { WebsiteIcon } from '../website-icon';", 'src/components'),
    helperCase("const load = () => import('./WebsiteForm.vue');", 'a component'),
    helperCase("export { useWebsiteSearch } from './useWebsiteSearch';", 'a composable or store'),
    // `allowed` lets through only what it matches.
    {
      code: "import { useAuthStore } from '@/stores/auth/useAuthStore';",
      filename,
      options: [{ ...options[0], allowed: String.raw`/use\w+Options$` }],
      errors: [{ messageId: 'statefulImport', data: { what: 'a composable or store' } }],
    },
  ],
});
