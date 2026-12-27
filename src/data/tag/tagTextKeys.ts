/** The tag texts that name the tag, so each tag type needs its own words for them. */
export const TAG_TEXT_KEYS = [
  'add',
  'added',
  'allAdded',
  'create',
  'delete',
  'deleteConfirm',
  'edit',
  'merge',
  'mergeHint',
  'mergeInto',
  'merged',
  'nameOf',
  'nameTaken',
  'newTooltip',
  'noneAdd',
  'noneMatch',
  'noneType',
  'renamed',
  'saved',
  'search',
] as const;

export type TagTextKey = (typeof TAG_TEXT_KEYS)[number];
