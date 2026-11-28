---
paths:
  - 'src/composables/**/*.ts'
  - 'src/components/**/use[A-Z]*.ts'
  - 'src/pages/**/use[A-Z]*.ts'
---

# Composable File Rules

## Where a Composable Goes

- A composable that only one component folder or page folder uses sits in that folder, with its test in the folder's `__tests__` (`selected-show-drawer/useSelectedShow.ts`, `pages/admin/show-edit/useShowEditor.ts`).
- `src/composables/<domain>` holds the rest: composables that several folders use, the `use<X>Options` composables of the filter definitions, generic helpers that any component could use (`useScrollSpy`, `useLongPress`, `useDragScroll`) and the ones `App.vue` uses.
- `src/__tests__/singleUseParts.test.ts` fails for a composable in `src/composables` with one user, and names the folder to move it to.

## Files

A domain folder such as `src/composables/show` holds composables, plus support files only its own composables use:

- `useX.ts`: the composables, one per file, each focused on one stateful concern with a deliberate return value. ESLint fails an exported function in `src/composables`, or in a `use*.ts` file elsewhere, whose name doesn't start with `use`. Stateless helpers go to `src/utils`.
- Support types or constants that nothing outside the folder imports (tests aside). A composable's own options and return types live in its file instead (`PaginatedSearchOptions` in `usePaginatedSearch.ts`).
- Once anything else imports a support file, it moves out: types to `src/interfaces/<domain>/` (`ShowSearchFilters`), constant lists to `src/data/<domain>/` (`showSortOptions`, `showSearchFilterDefinitions`). A list that needs Vue code, such as a filter's option loader, references a `useXOptions` composable here instead of holding it.
