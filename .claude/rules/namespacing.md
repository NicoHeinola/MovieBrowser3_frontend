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
- A file that has one owner lives in its owner's folder. The owner is the one component folder or the one page that uses it. This holds for parts (`.vue`) and for the files of the global layers' domain folders: composables, helpers, types, enums, data lists and query keys. For example, `outside-torrent-search` holds its search composable, settings type, mirror helper and each site's config.
- A page, an `app` part or `App.vue` that mounts the owner doesn't count as a second owner when it uses the file from its `.vue` files, or for types only. A page's own composable or helper that takes the file's code does count, so the file stays shared. Otherwise that page code would load the owner's components through its barrel.
- Such a private sibling gets no `index.ts`, and the owner imports it by relative path (`import NekoBtLanguageFlags from './language-flags/NekoBtLanguageFlags.vue'`). It moves out once a second owner uses it: a component to its own namespace, any other file to its global layer.
- Once a part of a component has about three files of its own, they go in a kebab-case subfolder named after the part, with its own `__tests__`: `show-editor/entries/`, `nekobt-browser/filters/`. Subfolders go one level deep and have no `index.ts`. A subfolder never names a kind of file (`types/`, `utils/`, `components/`), because that would rebuild the global layers inside one folder. The main component, the `index.ts` and the files that several parts share stay at the top.
- A file that several owners use lives in its global layer (`src/utils`, `src/data`, `src/interfaces`, `src/composables` or `src/enums`), in a domain folder (`show`, `website`), or in `common/` when it knows no domain. So does a file that only a store, a global composable or `App.vue` uses. Services, stores and `src/interfaces/api` keep their own layers.
- Every global layer and `src/components` have one pattern: `<layer>/common/` for generic code that knows no domain, and `<layer>/<domain>/` for everything else (`src/utils/common/env/`, `src/utils/show/`, `src/components/common/base-dialog/`, `src/components/show/show-card/`). A component namespace of a domain is a feature. Files in `common/` stay global even with one owner, because any part of the app could use them. Services and stores hold domain folders only. `src/interfaces/api` describes the backend for every domain, so it is neither. `ApiErrorCode` in `src/enums/common/api/` lists the backend's error codes of every domain, so it stays in `common/` too.
- `src/components/app/` is the app's frame: the top navigation and the dialog and snackbar providers. Like a page, it mounts features. `app` is in `DOMAIN_FOLDERS`, but its namespaces are not features.
- A feature namespace that only pages, the `app` frame, `App.vue`, common components or `src/composables` use stays: they put features together. One that only another feature uses moves into it.
- `crossDomainUses.json` in the repo root lists each feature that uses a feature of another domain (`show/show-editor` uses `tag/tag-autocomplete`). `npm run check` fails when the file is out of date. Run `npm run fix:usage`, and a new use shows as a new line in the diff.
- `src/__tests__/filePlacement.test.ts` checks this and names the folder to move each file to. It fails for:
  - a common namespace with fewer than two users (`confirm-dialog` and `shared-tooltip` are app-wide and stay);
  - a feature namespace with no user, or with one user that is another feature;
  - a file in a domain folder of a global layer, or a query key, that has one owner;
  - a file in a feature or page folder, other than a component, barrel or props type, that a second owner uses. A file that describes its component, such as a column count, may go in `PUBLIC_FEATURE_FILES` instead (none today);
  - a folder of a global layer, `src/components`, a service or a store that is not `common/` and not in `DOMAIN_FOLDERS`. A new domain goes in that list; generic code goes in `common/`. A domain in the list that no layer has a folder for fails too;
  - a component namespace without an `index.ts` or primary component, which is how a stray file in a domain folder shows up;
  - a subfolder two levels deep, named after a kind of file, or with an `index.ts`.

## Layer Boundaries

Dependencies point one way. ESLint (`layerBoundaries` in `eslint.config.js`) fails an import that goes the wrong way; tests may import anything.

- Import another layer with `@/` (`@/router`, not `../router`). The `layerBoundaries` patterns only see `@/` paths.
- Relative imports stay inside the top-level `src/<layer>` folder of the importing file, and inside `src/<layer>/common` for a file in it. The `local/no-relative-layer-exit` rule (`eslint/rules/noRelativeLayerExit.js`) fails one that leaves it, and `npm run fix:lint` rewrites it to `@/`.

| Layer                       | Must not import                                                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `interfaces`, `enums`       | anything but other interfaces and enums                                                                                        |
| `data`                      | components, pages, plugins, router, services, stores (a list that needs Vue code references a composable)                      |
| `utils`, `rules`            | components, composables, pages, router, services, stores                                                                       |
| `services`                  | components, composables, data, pages, router, stores                                                                           |
| `stores`                    | components, composables, pages, router                                                                                         |
| `plugins`                   | components, composables, pages, router, stores (only `plugins/index.ts`, the startup wiring, may import stores and the router) |
| `composables`, `components` | pages                                                                                                                          |
| `<layer>/common`            | what its layer must not import, plus any domain folder of any layer, `src/components/app` included                             |

The `app` frame mounts the dialog and snackbar providers, but the tools that open dialogs and show snackbars are common: `useDialog` and `useSnackbar` live in `src/composables/common/`, their types in `src/interfaces/common/`. The same goes for `TOP_NAVIGATION_HEIGHT` in `src/data/common/layout/`. Code that more than the frame needs goes to `common/` too, so common code never imports the frame.

A type that a lower layer needs lives in `src/interfaces`, not in the component or composable that first used it.

Helpers that live with their owner stay pure, like `src/utils`. The `local/no-stateful-import-in-helper` rule (`eslint/rules/noStatefulImportInHelper.js`) fails a helper in a component or page folder that imports a component, a `use*` file, a store, a service, the router or a page. Type imports are fine. Composables, barrels and `*SearchFilterDefinitions.ts` are not helpers.

## Barrels (`index.ts`)

- A component namespace under `src/components` that is used outside its folder has an `index.ts`. It is the folder's public surface: it exports exactly what code outside the folder imports, such as the component, its props types, a composable or a type. Everything else in the folder is private.
- Code outside the folder imports through the barrel, never a file inside it. Files inside the folder import each other by relative path, never through their own barrel. Create or update the `index.ts` in the same change.
- `src/__tests__/filePlacement.test.ts` fails for a barrel export that nothing outside imports, for an import that skips a barrel, and for a file that imports its own barrel.
- Utilities, enums, services and composables in their global folders get no barrels: import each file directly. Barrels inside one layer invite import cycles.
- Anywhere else, add a barrel only for a deliberate public surface that several namespaces import.

## Enums

- One enum per file, named after it. A shared enum lives in its domain folder (`src/enums/show/WatchStatus.ts`), or in `src/enums/common/` when it knows no domain (`SearchFilterType`).

## Static Data

- Content that ships with the frontend instead of coming from the backend is data: one exported constant per file. It lives with its owner, or in `src/data/<domain>/` when several owners use it (`src/data/changelog/changelogEntries.ts`). Configuration lists count too: sort options and search filter definitions (`outside-torrent-search/nyaa/nyaaSortOptions.ts`, `src/data/show/showSortOptions.ts`). Data holds no Vue code; a definition that needs some references a composable.
- A list that changes without code changes, such as the nyaa mirrors, comes from a `VITE_*` key read with `getEnvArray` (`src/utils/common/env`), listed in `.env.example` and `.env.production`. Tests get the production value through `test.env` in `vite.config.mts`.
- Type it with an interface next to it, or in `src/interfaces/<domain>/` when several owners use the type, never in `src/interfaces/api`. Cover its invariants (order, uniqueness, formats) in an adjacent `__tests__` file.
