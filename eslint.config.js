import tseslint from '@typescript-eslint/eslint-plugin';
import prettier from 'eslint-config-prettier';
import vuetify from 'eslint-config-vuetify';
import pluginVue from 'eslint-plugin-vue';

import { domainFolderImports } from './eslint/domainFolderImports.js';
import { noRelativeLayerExit } from './eslint/rules/noRelativeLayerExit.js';
import { noStatefulImportInHelper } from './eslint/rules/noStatefulImportInHelper.js';

/** Matches an export of a value (constant, function, class, enum); type and interface exports don't count. */
const valueDeclaration = 'VariableDeclaration|FunctionDeclaration|ClassDeclaration|TSEnumDeclaration';
const valueNamedExport = `ExportNamedDeclaration[declaration.type=/^(${valueDeclaration})$/]`;
const valueExport = `:matches(ExportDefaultDeclaration, ${valueNamedExport})`;

/**
 * One exported value per file, together with the types that belong to it (its options, parameters, return shape).
 * Barrels re-export a namespace's public surface instead.
 */
const oneValueExportPerFile = [
  {
    // A second exported value after the first one.
    selector: `Program > ${valueExport} ~ ${valueExport}`,
    message: 'Export one value per file. Move this export to a sibling file named after it.',
  },
  {
    // `export const a = 1, b = 2;`
    selector: 'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator ~ VariableDeclarator',
    message: 'Export one value per file. Move this export to a sibling file named after it.',
  },
];

/** Vue state and derived values name their type: `ref<boolean>(false)`, `computed<number>(…)`. */
const typedVuePrimitives = [
  {
    selector: 'CallExpression[callee.name=/^(ref|shallowRef|reactive|computed)$/]:not([typeArguments])',
    message: 'Give the Vue primitive its type: ref<boolean>(false), computed<number>(() => …).',
  },
];

/** `.vue` files hold no named types, so other files can import them and editors' Vue tooling can parse them. */
const noNamedTypesInVue = [
  {
    selector: 'Program > TSInterfaceDeclaration, Program > TSTypeAliasDeclaration',
    message: 'Move the type to a sibling .ts file named after it, or write a small one inline.',
  },
];

/** Why a field's explanation is a help icon, shared by the static and the bound `hint` rules. */
const hintMessage = 'Explain the field with a mdi-help-circle icon in #prepend with v-tooltip:bottom, not a hint.';

/** Why `v-icon` sizes must be named, shared by the static and the bound `size` rule. */
const iconSizeMessage = 'Give v-icon a named size (x-small, small, default, large, x-large), not pixels.';

/** A function exported from `src/composables`, or from a `use*.ts` file elsewhere, must be a `useX` composable. */
const composableNaming = [
  {
    selector: 'ExportNamedDeclaration > FunctionDeclaration[id.name!=/^use[A-Z]/]',
    message:
      'An exported function in a composable file must be a composable named useX. Move helpers to files of their own.',
  },
  {
    selector:
      'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator[id.name!=/^use[A-Z]/]' +
      '[init.type=/^(ArrowFunctionExpression|FunctionExpression)$/]',
    message:
      'An exported function in a composable file must be a composable named useX. Move helpers to files of their own.',
  },
];

/** The layers a pure helper must not import: `src/utils`, and helpers that live with their owner. */
const statefulLayers = ['components', 'composables', 'pages', 'router', 'services', 'stores'];

/**
 * The layers each layer must not import, so dependencies point one way: pages and components on top, then
 * composables and stores, then services, utils and data, with interfaces and enums at the bottom. Tests may import
 * anything.
 */
const layerRules = [
  {
    files: ['src/interfaces/**', 'src/enums/**'],
    forbidden: [
      'components',
      'composables',
      'data',
      'pages',
      'plugins',
      'router',
      'rules',
      'services',
      'stores',
      'utils',
    ],
    message: 'Interfaces and enums describe shapes; they import only other interfaces and enums.',
  },
  {
    files: ['src/data/**'],
    forbidden: ['components', 'pages', 'plugins', 'router', 'services', 'stores'],
    message: 'Data holds constants; a list that needs Vue code references a composable, nothing higher.',
  },
  {
    files: ['src/utils/**'],
    forbidden: statefulLayers,
    message: 'Utilities are plain helpers. Move shared types to src/interfaces and logic that needs state up a layer.',
  },
  {
    files: ['src/rules/**'],
    forbidden: ['components', 'composables', 'pages', 'router', 'services', 'stores'],
    message: 'Validation rules are plain functions; they may only use utilities, plugins (i18n) and types.',
  },
  {
    files: ['src/services/**'],
    forbidden: ['components', 'composables', 'data', 'pages', 'router', 'stores'],
    message: 'Services wrap backend calls; stores, composables and components call them, never the other way.',
  },
  {
    files: ['src/stores/**'],
    forbidden: ['components', 'composables', 'pages', 'router'],
    message: 'Stores hold client state and call services; UI layers use stores, not the other way.',
  },
  {
    // plugins/index.ts is the startup wiring that connects plugins to stores, so it may import them.
    files: ['src/plugins/**'],
    ignores: ['src/plugins/index.ts'],
    forbidden: ['components', 'composables', 'pages', 'router', 'stores'],
    message: 'Plugins set up libraries; only plugins/index.ts wires them to stores.',
  },
  {
    files: ['src/composables/**', 'src/components/**'],
    forbidden: ['pages'],
    message: 'Pages are entry points of routes; nothing but the router imports them.',
  },
];

/** The layers that keep generic code in `common/`, apart from the code of each domain. */
const commonLayers = ['components', 'composables', 'data', 'enums', 'interfaces', 'utils'];

/**
 * Keeps `<layer>/common/` free of domains. Flat config replaces a rule's options instead of merging them. So each
 * block repeats the forbidden layers of its layer, and it comes after the block of its layer.
 */
const commonRules = layerRules.flatMap(({ files, ignores, forbidden, message }) => {
  const commonFiles = files
    .filter((glob) => commonLayers.some((layer) => glob === `src/${layer}/**`))
    .map((glob) => glob.replace(/\/\*\*$/, '/common/**'));

  return commonFiles.length === 0
    ? []
    : [{ files: commonFiles, ignores, forbidden, message, extra: domainFolderImports }];
});

const layerBoundaries = [...layerRules, ...commonRules].map(
  ({ files, ignores = [], forbidden, message, extra = [] }) => ({
    files,
    ignores: [...ignores, 'src/**/__tests__/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: forbidden.flatMap((layer) => [`@/${layer}`, `@/${layer}/*`]), message }, ...extra] },
      ],
    },
  }),
);

/** This repo's own rules. Flat config allows one object per plugin name, so every block shares this one. */
const localPlugin = {
  rules: {
    'no-relative-layer-exit': noRelativeLayerExit,
    'no-stateful-import-in-helper': noStatefulImportInHelper,
  },
};

/** Runs `noRelativeLayerExit` on all source files. Tests may import anything, so it skips them. */
const layerFolderImports = {
  files: ['src/**'],
  ignores: ['src/**/__tests__/**'],
  plugins: { local: localPlugin },
  rules: { 'local/no-relative-layer-exit': 'error' },
};

/**
 * Keeps the helpers in component and page folders pure, as the `layerBoundaries` keep `src/utils` pure. Composables
 * and barrels are not helpers. Filter definitions may reference their `use<X>Options` composables, as in `src/data`.
 */
const pureHelpers = [
  {
    files: ['src/components/**/*.ts', 'src/pages/**/*.ts'],
    ignores: ['src/**/__tests__/**', 'src/**/use[A-Z]*.ts', 'src/**/index.ts'],
    plugins: { local: localPlugin },
    rules: { 'local/no-stateful-import-in-helper': ['error', { layers: statefulLayers }] },
  },
  {
    files: ['src/components/**/*SearchFilterDefinitions.ts', 'src/pages/**/*SearchFilterDefinitions.ts'],
    rules: {
      'local/no-stateful-import-in-helper': ['error', { layers: statefulLayers, allowed: String.raw`/use\w+Options$` }],
    },
  },
];

export default [
  ...(await vuetify()),
  prettier,
  {
    plugins: {
      '@typescript-eslint': tseslint,
      vue: pluginVue,
    },
    rules: {
      'antfu/top-level-function': 'off',
      // The TypeScript twin of `no-restricted-imports`: the layer rules replace that rule's options, not this one's.
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'pinia',
              importNames: ['storeToRefs'],
              message:
                "Read and write through the store object. A composable that needs a ref gets toRef(store, 'key').",
            },
          ],
        },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      'no-restricted-properties': [
        'error',
        {
          // Any object, so `window.crypto.randomUUID()` and `globalThis.crypto.randomUUID()` count too.
          property: 'randomUUID',
          message: 'crypto.randomUUID() is missing over plain HTTP on the LAN. Key rows with getUnsavedRowKey.',
        },
      ],
      'vue/attributes-order': [
        'error',
        {
          order: [
            'LIST_RENDERING', // v-for
            'TWO_WAY_BINDING', // v-model bindings
            'ATTR_DYNAMIC', // :
            'ATTR_STATIC', // normal
            'ATTR_SHORTHAND_BOOL', // boolean-prop
            'EVENTS', // @functions
            'DEFINITION',
            'GLOBAL',
            'UNIQUE', // key, ref
            'SLOT',
            'RENDER_MODIFIERS',
            'OTHER_DIRECTIVES',
            'CONTENT',
            'CONDITIONALS', // v-if, v-else, v-else-if
          ],
          alphabetical: true,
        },
      ],
    },
  },
  {
    files: ['**/*.{js,jsx,mjs,cjs,ts,tsx}'],
    rules: {
      'max-len': [
        'error',
        {
          code: 120,
          ignoreComments: true,
          ignoreUrls: true,
          // Prettier never breaks an import path, and a file deep in a feature folder has a long one.
          ignorePattern: String.raw`^import\s.+\sfrom\s'[^']+';$`,
        },
      ],
    },
  },
  {
    files: ['src/**/*.ts'],
    ignores: ['src/**/index.ts', 'src/**/*.d.ts', 'src/**/__tests__/**'],
    rules: {
      'no-restricted-syntax': ['error', ...oneValueExportPerFile, ...typedVuePrimitives],
    },
  },
  {
    // Flat config replaces a rule's options instead of merging them, so this repeats the one-value-export rule.
    // A composable that only one component or page uses sits in that folder, so its `use*.ts` file counts too.
    files: ['src/composables/**/*.ts', 'src/components/**/use[A-Z]*.ts', 'src/pages/**/use[A-Z]*.ts'],
    ignores: ['src/**/index.ts', 'src/**/*.d.ts', 'src/**/__tests__/**'],
    rules: {
      'no-restricted-syntax': ['error', ...oneValueExportPerFile, ...composableNaming, ...typedVuePrimitives],
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      'vue/padding-line-between-tags': 'off',
      // The script of a `.vue` file.
      'no-restricted-syntax': ['error', ...typedVuePrimitives, ...noNamedTypesInVue],
      // Named icon sizes scale with the font; pixel sizes don't. One rule covers `size="20"`, the other `:size="20"`.
      // A hint pushes the buttons beside the field out of line, so fields explain themselves with a help icon.
      'vue/no-restricted-static-attribute': [
        'error',
        { key: 'size', value: String.raw`/^\d/`, element: '/^(v-icon|VIcon)$/', message: iconSizeMessage },
        { key: 'hint', message: hintMessage },
        { key: 'persistent-hint', message: hintMessage },
      ],
      'vue/no-restricted-v-bind': [
        'error',
        { argument: 'hint', message: hintMessage },
        { argument: 'persistent-hint', message: hintMessage },
      ],
      'vue/no-restricted-syntax': [
        'error',
        {
          // A number, or a string starting with one (`'20px'`), bound to the size of a v-icon.
          selector:
            'VElement[rawName=/^(v-icon|VIcon)$/] VAttribute[directive=true][key.name.name="bind"]' +
            String.raw`[key.argument.name="size"] > VExpressionContainer > Literal[raw=/^['"]?\d/]`,
          message: iconSizeMessage,
        },
      ],
      // Spacing utilities (margin, padding, gap) use even steps, plus 5 (20px), which matches Vuetify's dialog and
      // toolbar insets. Typography uses the MD3 scale, because Vuetify 4 no longer ships the MD2 classes.
      'vue/no-restricted-class': [
        'error',
        '/^[mp][atrblsexy]?-n?(1|3|7|9|11|13|15)$/', // margin and padding, such as ma-1, px-3, mt-n7
        '/^g[acr]-(1|3|7|9|11|13|15)$/', // gap, such as ga-1, gr-3
        '/^text-(h[1-6]|subtitle-[12]|body-[12]|caption|overline|button)$/', // MD2 typography, such as text-caption
        // Siblings get their space from a flex parent with a gap. An indent is padding.
        String.raw`/^m[lrse]-n?\d+$/`, // side margins, such as ml-2, me-4
      ],
      'vue/max-len': [
        'error',
        {
          code: 120,
          ignoreComments: true,
          ignoreHTMLAttributeValues: false,
          ignoreHTMLTextContents: false,
          ignoreUrls: true,
        },
      ],
    },
  },
  {
    // Every dialog shares base-dialog's title bar, padding and action bar.
    files: ['**/*.vue'],
    ignores: ['src/components/common/base-dialog/**'],
    rules: {
      'vue/no-restricted-html-elements': [
        'error',
        { element: ['v-dialog', 'VDialog'], message: 'Wrap the dialog content in base-dialog.' },
      ],
    },
  },
  ...layerBoundaries,
  layerFolderImports,
  ...pureHelpers,
];
