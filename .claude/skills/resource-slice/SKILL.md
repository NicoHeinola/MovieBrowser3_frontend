---
name: resource-slice
description: Adds or extends a backend resource end-to-end in the MovieBrowser3 frontend: API contracts, service, service test, query key, admin page or edit dialog, route and nav link. Use when the user asks to add CRUD/admin management for a new backend entity, wire a new endpoint family into the UI, or "add X like show sections". Not for features that aren't CRUD (`feature-slice`).
---

# Resource Slice

Reference slice: **show sections**. Before writing anything, read the files it touches so the output matches them:
`interfaces/api/models/ShowSection.ts`, `interfaces/api/requests/{Create,Update}ShowSectionRequest.ts`, `services/show/showSectionService.ts`, `ShowQueryKey.AdminShowSections` in `enums/show/showQueryKey.ts`, `components/show/show-section-edit-dialog/*`, `pages/admin/home-page/HomePageView.vue`.

A new kind of name that the user puts on things (like categories, website tags or link tags) is no resource of its own: it is a `TagType` (see the `tags` rule).

## 1. Decide Ownership

- Pick the service domain folder. Reuse an existing one when the endpoints belong to the same backend area (show sections live under `services/show/`). A new domain folder needs its name in `DOMAIN_FOLDERS` in `src/__tests__/filePlacement.test.ts`.
- If the resource has its own endpoint family, give it a **new sibling service**. Don't grow the parent service.
- Ask the user for the backend field names when they're unknown. Don't guess snake_case shapes.

## 2. Contracts

- `models/<Name>.ts`, `requests/Create<Name>Request.ts` and `requests/Update<Name>Request.ts`. Keep one model or request type per file and the backend's field names as-is.
- Paginated lists reuse `PaginatedResponse<T>`. Plain arrays get no response file.

## 3. Service + Test

- Use the `list/get/create/update/remove` object-export shape.
- Add `services/<domain>/__tests__/<name>Service.test.ts` that mocks `apiClient` and asserts the URLs and payloads.
- Uploads go through `toFormData` with a multipart header, and the test asserts `FormData`.

## 4. Query Key

- Add a string enum `<name>QueryKey.ts`, or extend the existing one for the domain. It starts next to its first owner, and moves to its domain folder of `enums` once several owners use it. Each call site gets its own member.

## 5. UI

- **Edit dialog**: `components/<domain>/<name>-edit-dialog/` with `<Name>EditDialog.vue`, `<name>EditDialogRules.ts` (`getRules()`) and `index.ts`.
  - Follow the show section dialog: `DialogComponentProps<boolean>`, `base-dialog` slots, `base-form`, `isSaving`, change detection and confirm-on-delete.
- **Page**: `pages/admin/<names>/<Names>View.vue`. Read the data with `useAPIQuery` and `placeholderData: (prev) => prev`, and show loading with the table's `loading` prop, or a `v-skeleton-loader` for other content.
  - Open the dialog with `dialog.showDialog({ component, props: { entity: deepClone(x) } })` and refetch when it returns `true`.
- If many rows need scanning, use a `*Table.vue` wrapper instead (see the `vuetify-data-table` rule).

## 6. Route + Nav

- Most resources belong to a subject that has an admin page already: add a tab to that page (its route's `meta.tabs` and `:tab` param), and put the list in a component the page shows in that tab.
- Only a new subject gets a lazy route `admin-<names>` with `meta: { requiresAuth: true, requiresAdmin: true }` in `src/router/index.ts`, and an entry in `ADMIN_NAVIGATION_LINKS` (`src/data/common/navigation/adminNavigationLinks.ts`) with an `mdi-*` icon.

## 7. Validate

- `npm run fix`, then `npm run check`.
- If the slice changed ownership or conventions, update the matching `.claude/rules/*` file in the same change.
- Suggest a commit such as `feat(<name>): add <name> management with CRUD operations`.
