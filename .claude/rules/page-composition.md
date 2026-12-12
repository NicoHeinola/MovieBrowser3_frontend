---
paths:
  - 'src/pages/**/*.vue'
---

# Page Composition Rules

## Layout

- Pages live at `src/pages/<access>/<name>/<Name>View.vue`, where access is `guest`, `authenticated` or `admin`.
- Pages assemble sections and wire route state. Reusable cards, banners, navigation blocks and repeated markup go in namespaced components under `src/components`.
- Start with `<page-background />` and `<page-container>`, then lay out `titled-section`s in `v-row` and `v-col`. Pages without navigation (login, setup) use `<movie-background />` instead of `<page-background />`, so their `glass-panel` cards have something to show through.
- Content has two widths. A list or form that reads top to bottom (a tags table, Users, a settings form, the search toolbar) sits in `<v-col v-bind="NARROW_COLUMN">` (`src/data/common/layout/narrowColumn.ts`) inside a `v-row justify="center"`. A grid, a wide table or side-by-side sections (Shows, nekoBT, Downloads, Videos) take the full width. No other column sizes for page content.
- A sticky menu beside the content (the show editor's sections, the torrent sites) is a `side-menu-layout`: it draws the columns, the gray title, the list and the sticky offset (`SIDE_MENU_STICKY_TOP`). An empty column on the right as wide as the menu keeps the content centered under the page's tabs. The menu's component renders only its `v-list-item`s, with `rounded="lg"`.
- A page split into tabs must not jump when they switch. Give every tab's `v-row` the same `gap`, because Vuetify uses a row's own gap as the margin above it, and keep the section header buttons one size (a round icon button is taller than a text button).
- A page's tabs come from its route's `meta.tabs`. Place `<page-tabs />` at the top of the `page-container`, read the open tab with `const { tab } = useRouteTab<'a' | 'b'>()` from the same barrel and show each tab's content with `v-show`, so every tab stays mounted and keeps unsaved fields. A tab that only shows a polled list, such as Downloads, uses `v-if` instead, so it polls only while it is open. A list in a tab is a component (`user-browser`, `download-manager`), not page markup. A switch keeps the URL query, so a search survives it; tabs whose searches share no params (Discover) pass `clears-query` to drop it. A count on a tab, such as the active downloads, goes in `<page-tabs :badges="{ downloads: count }" />`, and the same count in the navigation link's `tabBadges` in `TopNavigation.vue`.
- A choice inside a tab that should reopen next time, such as the torrent site, uses `useStoredTab` (`src/composables/common/tab`).

## Data

- Mutations that take several requests, recover from errors or keep state while they run belong in a composable (`useShowSections` saves the section order), or in a store under `src/stores` when the state outlives the page. A single service call after a dialog or button stays in the component.

## Search Pages

- Searchable list pages (shows, search, websites, users) share one layout. Use `search-toolbar` (search field, `sort-menu`, filter button with badge), `result-count` above the results and `search-filter-drawer`, which renders the page's filter definitions. Results shown in a table sort by its column headers instead of a `sort-menu`.
- Keep the search, filter and sort state in a `use<Domain>Search` composable built on `usePaginatedSearch`, whether the results are cards or a table, and for a search inside a tab or panel too (the tags tabs' `useTagSearch`, without `routeQuery`). It supplies only the domain parts (query key, list call, filters, default sort, page size) and renames `items` to the domain name. Put the sort choices in `<domain>SortOptions.ts` and the filters' shape in `<Domain>SearchFilters.ts`. All of these live with the search's owner (`website-browser`, `user-browser`), or in the global layers when several owners share the search (`useShowSearch`, `src/data/show/showSortOptions.ts`).
- Define each filter once, in `<domain>SearchFilterDefinitions.ts` next to the search's other files, as a `SearchFilterDefinition`: a `SearchFilterType.Chips` group of include/exclude chips, a `SearchFilterType.Switch`, a `SearchFilterType.Range`, or a `SearchFilterType.Choice` for a backend that takes one value (its `emptyValue` filters nothing; clearing and clicking the picked chip again pick it, so it needs a chip of its own only when "everything" reads better as a choice). A definition holds the URL param, backend params, drawer texts and options; options that load or translate come from a `use<X>Options` composable next to the definitions. `createSearchFilters` (`src/utils/common/filter`) turns the definitions into the empty filters, backend params, active count and URL reading and writing, and takes optional default filters. Do not hand-write those or a per-domain drawer. For a backend that takes another shape, give `api` a function: a chips filter for a backend that does not take value lists, a choice whose value stands for several params (the Anime tab's "this season"). Add a new `type` only when a real filter needs another control. Sort values are backend sort strings such as `-created_at`.
- Every search page keeps its state in the URL query: the `use<Domain>Search` composable passes `routeQuery` to `usePaginatedSearch` (`q`, `sort` and `page`, plus the filter params from `createSearchFilters`). Only one search per page can do this. Changes use `router.replace`, so a `temporary` drawer that edits them needs `disable-route-watcher`.
- A search that opens on another site instead of listing results (the nyaa site) keeps the same look: `search-toolbar` with its `submit` event (Enter) and `append` slot for the open button, and `search-filter-drawer` with `apply-text` in place of the result count.
- The empty state is an info alert. It offers "Clear filters" only when filters are active. Adding items goes through the page's floating action button, not the alert.
