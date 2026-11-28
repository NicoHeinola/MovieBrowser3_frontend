---
paths:
  - 'src/components/features/tag/**'
  - 'src/composables/tag/**'
  - 'src/utils/tag/**'
  - 'src/enums/tag/**'
---

# Tag Rules

The backend keeps every kind of tag in one `tags` table with a `type` (`TagType`), behind one `/tags` API. The frontend has one copy of each tag piece, and each piece takes the `TagType`:

- `tagService.list(type, query)` lists one type. The other calls take a tag id.
- `tag-manager` is a whole tags tab: the search, the table (rename, delete, counts), the add dialog and the paging. Its private parts (`TagTable`, `TagCreateDialog`) are not exported. A click on a count emits `click:count`: the page then lists what uses the tag, through its browser's exposed method (`showWebsitesWithTag`, `showShowsWithLinkTag`).
- `tag-autocomplete` picks tags, with `multiple` for a list (websites) or without it for one tag (links). Its `v-model` is the picked `Tag[]`, pending ones too.
- `useCreatePendingTags` creates a form's pending tags on save, once per name, and puts the saved tags in their place. The form then sends the ids of its tags.

Every tags table uses the same texts: a "Uses" count and one empty text. A new tag type adds a `TagType` value and a row in `TAG_TYPE_RELATED_QUERY_KEYS` (`tag-manager/tagTypeRelatedQueryKeys.ts`): the query keys of the lists that show its names. Its search filter gets its chips from `useTagOptions(type)`, and the backend needs an include and an exclude filter for it.

## Pending Tags

A tag typed in a form is pending until the form saves: `createPendingTag` gives it a negative id, and `isPendingTag` checks for one. Backend ids are always positive. The autocomplete needs a unique id for each item anyway, so the sign marks a pending tag. A separate flag could disagree with the id.
