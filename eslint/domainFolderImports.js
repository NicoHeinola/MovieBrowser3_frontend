/** Why common code must not import a domain folder. */
const message = "Common code is generic and knows no domain. Move code that needs a domain into that domain's folder.";

/**
 * The `no-restricted-imports` patterns for an import of a domain folder of any layer. Every folder next to `common/` is
 * a domain, and so is the `app` frame. Services and stores hold only domain folders. `src/interfaces/api` describes the
 * backend for every domain, so it is no domain.
 */
export const domainFolderImports = [
  {
    regex: [
      '^@/(?:',
      '(?:components|composables|data|enums|services|stores|utils)/(?!common(?:/|$))',
      '|interfaces/(?!(?:api|common)(?:/|$))',
      ')',
    ].join(''),
    message,
  },
];
