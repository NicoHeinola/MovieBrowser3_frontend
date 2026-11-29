---
paths:
  - 'src/composables/**/*.ts'
  - 'src/components/**/use[A-Z]*.ts'
  - 'src/pages/**/use[A-Z]*.ts'
---

# Composable File Rules

A domain folder such as `src/composables/show` holds composables, plus support files that only its own composables use. A composable with one owner keeps its test in its owner's `__tests__` (`pages/admin/show-edit/__tests__/useShowEditor.test.ts`).

## Files

- `useX.ts`: the composables, one per file, each focused on one stateful concern with a deliberate return value. ESLint fails an exported function in `src/composables`, or in a `use*.ts` file elsewhere, whose name doesn't start with `use`. Stateless helpers go in helper files of their own.
- Support types or constants that nothing outside the folder imports (tests aside). A composable's own options and return types live in its file instead (`PaginatedSearchOptions` in `usePaginatedSearch.ts`).
- Once anything else imports a support file, it moves out: types to `src/interfaces/<domain>/` (`ShowSearchFilters`) or to `src/interfaces/common/` when they know no domain (`PaginatedSearchState`), constant lists to `src/data/<domain>/` (`showSortOptions`, `showSearchFilterDefinitions`).
