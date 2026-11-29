/**
 * A `no-restricted-imports` pattern for an import of a domain folder of any layer. Every folder next to `common/` is a
 * domain, and so are the feature components. Services and stores hold only domain folders. `src/interfaces/api`
 * describes the backend for every domain, so it is no domain. `src/components/layouts` is no domain yet.
 */
export const domainFolderImport = {
  regex: [
    '^@/(?:',
    '(?:composables|data|enums|services|stores|utils)/(?!common(?:/|$))',
    '|interfaces/(?!(?:api|common)(?:/|$))',
    '|components/features(?:/|$)',
    ')',
  ].join(''),
  message: "Common code is generic and knows no domain. Move code that needs a domain into that domain's folder.",
};
