---
paths:
  - 'src/components/tag/**'
  - 'src/composables/tag/**'
  - 'src/utils/tag/**'
  - 'src/enums/tag/**'
  - 'src/pages/admin/shows/**'
---

# Tag Rules

The backend keeps every kind of tag in one `tags` table with a `type` (`TagType`), behind one `/tags` API. The frontend has one copy of each tag piece, and each piece takes the `TagType`:

- `tagService.list(type, query)` lists one type. The other calls take a tag id.
- `tag-manager` is a whole tags tab: the search, the table (icon, rename, delete, counts), the add dialog and the paging. Its private part `TagTable` is not exported. A click on a count emits `click:count`: the page then pushes its list tab with the tag's filter in the URL query (`?category=5`). The list's search reads the URL, and Back returns to the tags. After every add, change, merge or delete it reloads the lists in `TAG_TYPE_RELATED_QUERY_KEYS`. For show tags those are the `ShowQueryKey` lists, the Home sections too.
- `tag-edit-dialog` holds a tag's name and icon, for a new tag and a saved one. Its `save` prop keeps them: the tags table saves at once, a tag field makes a pending tag.
- `tag-manager` also holds the merge dialog (`TagMergeDialog`), which picks the tag that takes another one's place.
- `tag-autocomplete` picks tags, with `multiple` for a list (websites, show categories) or without it for one tag (links, a Home section). Its `v-model` takes the caller's own shape, pending tags too: a `Tag[]`, or a `Tag | null` for one tag. A list without `multiple` holds at most one tag (links). An add item under the list opens `tag-edit-dialog`, as does Enter on a new name, so a new tag gets its icon too. `isCreatable` turns both off, and `excludedIds` leaves tags out of the list (the merge dialog). `disabledIds` shows tags that can't be picked. Items and chips show each tag's icon.
- `useCreatePendingTags` creates a form's pending tags on save, once per name, and puts the saved tags in their place. The form then sends the ids of its tags.
- Every tag can have an `icon`. A place that needs one, such as a Home section's heading, falls back to `TAG_FALLBACK_ICON` (`src/data/tag/`).
- Categories are the show tags, `TagType.Show`: the code says show tag. Every UI text says category. The shared tag pieces take their texts through `getTagTextKey`, which picks the `category` i18n block for show tags and the `tag` block for the others. Shows send them as `tags` and save them as `tag_ids`, like websites, and Home sections point at one with `tag_id`.

Every tags table uses the same texts: a "Uses" count and one empty text. A new tag type adds a `TagType` value and a row in `TAG_TYPE_RELATED_QUERY_KEYS` (`tag-manager/tagTypeRelatedQueryKeys.ts`): the query keys of the lists that show its names. Its search filter gets its chips from `useTagOptions(type)`, and the backend needs an include and an exclude filter for it.

## Pending Tags

A tag typed in a form is pending until the form saves: `createPendingTag` gives it a negative id, and `isPendingTag` checks for one. Backend ids are always positive. The autocomplete needs a unique id for each item anyway, so the sign marks a pending tag. A separate flag could disagree with the id.
