---
paths:
  - 'src/components/**'
  - 'src/composables/**'
  - 'src/data/**'
  - 'src/enums/**'
  - 'src/interfaces/**'
  - 'src/pages/**'
  - 'src/plugins/**'
  - 'src/router/**'
  - 'src/rules/**'
  - 'src/services/**'
  - 'src/stores/**'
  - 'src/utils/**'
---

# Naming and Structure Rules

## Where a File Goes

- Every new file under `src/` goes in a namespace folder for one logical unit, never straight into `src/components`, `src/pages`, `src/utils`, `src/plugins` or `src/services`. Reuse a namespace when the file belongs to it; start a new one for an unrelated job.
- Component and page folders are kebab-case (`show-grid`, `top-navigation`). The primary component is PascalCase and matches the folder (`ShowGrid.vue`). No `types.ts`, `helpers.ts`, `utils.ts` or `common.ts`.
- A part that only one component folder uses goes in that folder as a private sibling: a `.vue` file (a dialog's tab panels, form sections, a dialog only it opens) or a type. It gets no subfolder and no `index.ts`, and is imported by relative path (`import NekoBtTable from './NekoBtTable.vue'`). It gets its own namespace once a second component folder imports it.
- A feature namespace that only pages, layouts, `App.vue`, common components or `src/composables` use stays: they put features together. One that only another feature uses moves into it.
- `src/__tests__/filePlacement.test.ts` checks this and names the folder to move each part to. It fails for:
  - a common namespace with fewer than two users (`confirm-dialog` and `shared-tooltip` are app-wide and stay);
  - a feature namespace with no user, or with one user that is another feature;
  - an interface outside `api/` with one user, unless that user is in `src/data` or `src/interfaces`.

## Layer Boundaries

Dependencies point one way. ESLint (`layerBoundaries` in `eslint.config.js`) fails an import that goes the wrong way; tests may import anything.

- Import another layer with `@/` (`@/router`, not `../router`). The `layerBoundaries` patterns only see `@/` paths.
- Relative imports stay inside the top-level `src/<layer>` folder of the importing file. The `local/no-relative-layer-exit` rule (`eslint/rules/noRelativeLayerExit.js`) fails one that leaves it, and `npm run fix:lint` rewrites it to `@/`.

| Layer                       | Must not import                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `interfaces`, `enums`       | anything but other interfaces and enums                                                                                        |
| `data`                      | components, pages, plugins, router, services, stores (a list that needs Vue code references a composable)                      |
| `utils`, `rules`            | components, composables, pages, router, services, stores                                                                       |
| `services`                  | components, composables, data, pages, router, stores                                                                           |
| `stores`                    | components, composables, pages, router                                                                                         |
| `plugins`                   | components, composables, pages, router, stores (only `plugins/index.ts`, the startup wiring, may import stores and the router) |
| `composables`, `components` | pages                                                                                                                          |

A type that a lower layer needs lives in `src/interfaces`, not in the component or composable that first used it.

## Barrels (`index.ts`)

- A component namespace under `src/components/common`, `features` or `layouts` that is used outside its folder has an `index.ts`. It is the folder's public surface: it exports exactly what code outside the folder imports, such as the component, its props types, a composable or a type. Everything else in the folder is private.
- Code outside the folder imports through the barrel, never a file inside it. Files inside the folder import each other by relative path, never through their own barrel. Create or update the `index.ts` in the same change.
- `src/__tests__/filePlacement.test.ts` fails for a barrel export that nothing outside imports, for an import that skips a barrel, and for a file that imports its own barrel.
- Utilities, enums, services and composables in their global folders get no barrels: import each file directly. Barrels inside one layer invite import cycles.
- Anywhere else, add a barrel only for a deliberate public surface that several namespaces import.

## Enums

- Shared enums live in a folder under `src/enums` named for their concern, one enum per file, named after it (`settingQueryKey.ts`).

## Static Data

- Content that ships with the frontend instead of coming from the backend lives in `src/data/<domain>/`, one exported constant per file (`src/data/changelog/changelogEntries.ts`). Shared configuration lists count too: sort options and search filter definitions (`src/data/show/showSortOptions.ts`). Data holds no Vue code; a definition that needs some references a composable.
- A list that changes without code changes, such as the nyaa mirrors, comes from a `VITE_*` key read with `getEnvArray` (`src/utils/env`), listed in `.env.example` and `.env.production`. Tests get the production value through `test.env` in `vite.config.mts`.
- Type it with interfaces in `src/interfaces/<domain>/`, not `src/interfaces/api`, and cover its invariants (order, uniqueness, formats) in an adjacent `__tests__` file.
