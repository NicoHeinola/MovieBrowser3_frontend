import type { ShowDraft } from '@/components/show/show-editor';
import type { Show } from '@/interfaces/api/models/Show';

import { deepClone } from '@/utils/common/clone/deepClone';

/**
 * Makes an editable copy of a show from the backend. A tag list that the API left out becomes an empty list.
 * @param show - The show as the backend returned it.
 * @returns The draft.
 */
export const getShowDraft = (show: Show): ShowDraft => {
  const draft = deepClone(show);

  // Fill the lists in place, so the copy gets no keys that the show doesn't have, such as `entries: undefined`
  draft.tags ??= [];
  for (const link of (draft.entries ?? []).flatMap((entry) => entry.links ?? [])) {
    link.tags ??= [];
  }

  return draft as ShowDraft;
};
