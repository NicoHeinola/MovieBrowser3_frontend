---
name: feature-review
description: Lists what to check when reviewing a frontend change in this repo (local edits, staged changes, a diff, a branch or a PR). Use with the global `review-changes` skill when asked to review changes or judge whether a change is safe to merge: this skill adds the repo's high-risk areas, `review-changes` gives the steps and the report. Not for backend changes (the backend's `api-review`).
---

# Feature Review

Review the changed files first; read further only as far as the affected boundaries need. Skip style that ESLint or Prettier already enforce.

## Workflow

1. Confirm the intended behavior (ticket, commit message or the user's ask).
2. Run `npm run check` and note the result.
3. Check correctness: user-visible states, edge cases, nullability, loading and error states.
4. Check the repo's high-risk areas:
   - Pages accumulating feature logic that belongs in components, composables or stores.
   - API interfaces drifting from backend field names, or services reshaping payloads.
   - Query keys or cache updates that leave stale data after a mutation.
   - Routes bypassing page namespaces or missing `requiresAuth` / `requiresAdmin`.
   - Theme colors or spacing hard-coded instead of the Vuetify plugin and utilities.
   - UI copy missing from `en.json` or `fi.json`, or a user-facing change without a changelog line.
   - New utilities or services without tests.
5. Check what the rules don't cover, each found in a past review:
   - **Shape adapters**: a writable computed, or a `:model-value` plus `@update` pair, that only reshapes data. Fix the form data (a required field filled once at load) or the field component (it takes the caller's shape, or `null`). #112 had three: `showTags`, `sectionTags`, `icon`.
   - **Actions in display components**: a table or card that takes a prop only to decide what its action does. The parent owns the action and fills a slot. #109's nekoBT table took the target show and ran the downloads.
   - **A concern spread over a page**: a feature added to a page that already holds that concern's query, link params or actions. Move the concern into one composable first, then add the feature. In #125 a composable cancelled torrents and returned their ids, so the page could take them out of the link. Returning ids is fine when callers need different endings: since #130, `useUnusedDownloadCancel` returns them because a discard cleans up the link, but a leave must not.
   - **Loose types**: `any`, `Record<string, unknown>` or a cast on data whose shape is known. Use the typed interface from `src/interfaces/api`.
6. Report findings, most severe first, each with a concrete scenario, file reference and fix. Without `review-changes`, use the same order and say what could not be checked.

## Done when

- Every finding has a scenario and a file reference, or the report says plainly that nothing was found and what wasn't checked.
