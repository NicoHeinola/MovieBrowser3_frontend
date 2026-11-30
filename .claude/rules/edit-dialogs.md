---
paths:
  - 'src/components/**/*-edit-dialog/**'
  - 'src/composables/**/use*EditDialog.ts'
---

# Edit Dialog Rules

`show-section-edit-dialog` is the reference dialog.

## Dialog Component

- Props are `defineProps<DialogComponentProps<boolean>>()`, or a sibling `<dialog>Props.ts` interface that extends it when the dialog takes more (`showSectionEditDialogProps.ts`). Visibility is `defineModel<boolean>({ required: true })`, and the entity is a named `defineModel`.
- Wrap the content in `base-dialog` with `#title`, `#default` and `#actions` slots.
- Snapshot the original in `onMounted` with `deepClone`. On save, skip the update when `getChangedObject(original, entity)` returns `undefined`.
- Close with `props.close(true)` after a save or delete, so the caller knows to refetch.

```ts
const props = defineProps<ShowSectionEditDialogProps>();

const showSection = defineModel<ShowSectionFormData>('showSection', { required: true });
const originalShowSection = ref<ShowSectionFormData | null>(null);

const isDialogVisible = defineModel<boolean>({ required: true });

onMounted(() => {
  if (showSection.value?.id) {
    originalShowSection.value = deepClone<ShowSectionFormData>(showSection.value);
  }
});
```

## Opening the Dialog

- The caller passes `deepClone(entity)` or an empty entity (`id: 0`) and refetches when the dialog closes with `true`.
- Websites are edited from more than one page, so their dialog opens through `useWebsiteEditDialog`. It owns the clone, the empty entity and the cache invalidation, and returns whether the dialog saved.
- Shows are too big for a dialog: they are edited on the `admin-show-edit` / `admin-show-new` pages (`show-editor` components, `useShowEditor`). Link there with `router.push` instead of opening a dialog. To start a new show from an outside page, link to `admin-show-new` with `?template=<page link>`; the page loads the show template and fills the draft (`useShowEditor().applyTemplate`).
