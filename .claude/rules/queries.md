---
paths:
  - 'src/components/**/*.vue'
  - 'src/components/**/*.ts'
  - 'src/pages/**/*.vue'
  - 'src/pages/**/*.ts'
  - 'src/composables/**/*.ts'
  - 'src/**/*QueryKey.ts'
  - 'src/utils/common/query/**/*.ts'
---

# Query Rules

## Query Keys

- Query keys are string enums in `<domain>QueryKey.ts`. A key enum that one owner uses lives with that owner (`nekobt-browser/nekoBtQueryKey.ts`); a shared one lives in its domain folder of `src/enums` (`src/enums/show/showQueryKey.ts`). Give each call site its own member, even when two call sites fetch the same endpoint.
- Every value is unique across the app, because two keys with one value share a cache entry. `src/__tests__/queryKeys.test.ts` checks it.
- A shared component or composable that lists one of several kinds adds the kind as the next key part, so each kind keeps its own cache entry: `[TagQueryKey.TagAutocomplete, type]`. `usePaginatedSearch` takes such a key too.

```ts
export enum TagQueryKey {
  AdminTags = 'adminTags',
  AdminTagNames = 'adminTagNames',
  TagAutocomplete = 'tagAutocomplete',
  FilterTags = 'filterTags',
}
```

## Reading Data

- Use `useAPIQuery` from `src/composables/common/api/` as the shared `useQuery` wrapper. It adds centralized error handling through the snackbar provider.
- A read the user didn't ask for, such as a badge's count, passes `{ isSilent: true }`. Callers that share its query still report the failure themselves.
- Call `useAPIQuery` directly in pages and components with inline query options. Do not create per-domain query composables unless the same query configuration is reused across multiple call sites.
- Return the full query result object rather than cherry-picking; let callers destructure what they need.
- List calls take `ApiQueryParams`: `sort: '-name'`, `filter`, `page: { number, size }`. `page: { number: 0, size: 0 }` fetches everything. Paginated endpoints return `PaginatedResponse<T>`.
- Keep the previous page on screen while a new one loads with `placeholderData: (previousData) => previousData`.
- Poll with `refetchInterval` and `getPollInterval`, which polls only while the data moves and stops after a failed read: every failed poll would show its snackbar again.
- A background run the backend reports as `BackgroundRunStatus` (`{ running, finished_at, error }`: the video file check, the video base folder move) is followed with `useBackgroundRun`. It polls only while a run is in progress and reports each end once, also an end that a start request returned (`followStatus`): the caller gives what a finished run says, the message for a failed one, the warning for an interrupted one, and the data to read again. A running card takes its progress from `getBackgroundRunProgress`.

## Updating the Cache

- `getQueryKeyFilter(ShowQueryKey, …)` matches every query keyed by a member of one or more key enums. Pass it to `invalidateQueries`, `setQueriesData` or `getQueryCache().findAll` instead of looping over `Object.values(...)`.
- `updateCachedObjects(data, update)` rewrites matching objects in any cache shape and keeps untouched references. Match on shape as well as id (`entries` for shows, `url` for websites), because nested objects such as tags share ids.

```ts
await queryClient.invalidateQueries(getQueryKeyFilter(WebsiteQueryKey, TagQueryKey));
```

- Changes to one show (watch progress, watch status) patch every `getQueryKeyFilter(ShowQueryKey)` query in place instead of refetching.
- Watch status changes, saved here or streamed in, only mark the watch-status-filtered lists stale (`refetchType: 'none'`), so a changed show doesn't vanish under the user. The stream echoes this tab's own saves, which this keeps harmless.
- The show drawer takes only `v-model:show-id` and reads its show from the `SelectedShow` query, which starts from the copy in a cached list. Don't hand it a cloned show.
