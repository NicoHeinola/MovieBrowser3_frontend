/** Why common code must not import a domain folder. */
const message = "Common code is generic and knows no domain. Move code that needs a domain into that domain's folder.";

/**
 * The parts of the `app` frame that common code may use, each with the names it may take. Every page relies on them.
 * `useConfirmDialog` opens dialogs through the dialog provider, and the dialog props types build on its
 * `DialogComponentProps`. `useCommonSnackbar` shows its messages through the snackbar provider. `PageBackground` starts
 * below the top navigation, so it takes the height of the bar.
 */
const commonAppParts = {
  'dialog-provider': ['DialogComponentProps', 'useDialog'],
  'snackbar-provider': ['SnackbarColor', 'SnackbarDismissReason', 'SnackbarPresetOptions', 'useSnackbar'],
  'top-navigation': ['TOP_NAVIGATION_HEIGHT'],
};

/**
 * The `no-restricted-imports` patterns for an import of a domain folder of any layer. Every folder next to `common/` is
 * a domain. Services and stores hold only domain folders. `src/interfaces/api` describes the backend for every domain,
 * so it is no domain. From the `app` frame, common code may take only the names in `commonAppParts`.
 */
export const domainFolderImports = [
  {
    regex: [
      '^@/(?:',
      '(?:composables|data|enums|services|stores|utils)/(?!common(?:/|$))',
      '|interfaces/(?!(?:api|common)(?:/|$))',
      `|components/(?!(?:common|app/(?:${Object.keys(commonAppParts).join('|')}))(?:/|$))`,
      ')',
    ].join(''),
    message,
  },
  ...Object.entries(commonAppParts).map(([part, allowImportNames]) => ({
    regex: `^@/components/app/${part}(?:/|$)`,
    allowImportNames,
    message,
  })),
];
