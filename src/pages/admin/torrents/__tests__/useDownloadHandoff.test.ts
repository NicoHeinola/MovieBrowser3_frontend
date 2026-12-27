import type { ShowDraft } from '@/components/show/show-editor';
import type { EffectScope, Ref } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope, ref } from 'vue';

import { useTorrentsTab } from '@/pages/admin/show-edit/useTorrentsTab';
import { useDownloadHandoff } from '../useDownloadHandoff';

const resolve = vi.fn((route: unknown) => ({ href: JSON.stringify(route) }));

vi.mock('vue-router', () => ({ useRouter: () => ({ resolve }) }));

/** A draft of a new show, filled in from an AniList page. */
const DRAFT = {
  titles: [{ title: 'Frieren', is_primary: true }],
  card_image_url: 'card.jpg',
  tags: [],
  entries: [{ links: [{ url: 'https://anilist.co/anime/154587' }] }],
} as unknown as ShowDraft;

const scopes: EffectScope[] = [];

/**
 * Opens an editor tab, which takes the torrents handed to it, as the show editor page does.
 * @param showId - The edited show, or null for a new show.
 * @returns The editor's callback for the torrents it was handed, and its "Find torrents" action.
 */
const openEditorTab = (showId: Ref<number | null> | number | null) => {
  const onAdded = vi.fn(async () => {});
  const scope = effectScope();
  scopes.push(scope);
  const { openTorrentsTab } = scope.run(() => useTorrentsTab(showId, onAdded))!;

  return { onAdded, openTorrentsTab };
};

/**
 * Reads the query of the Torrents tab that was opened last.
 * @returns The query params.
 */
const getOpenedQuery = (): Record<string, string | undefined> =>
  (resolve.mock.lastCall![0] as { query: Record<string, string | undefined> }).query;

describe('useDownloadHandoff', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // jsdom can't close or open a window
    vi.spyOn(window, 'close').mockImplementation(() => {});
    vi.spyOn(window, 'open').mockReturnValue(null);
  });

  afterEach(() => {
    vi.useRealTimers();
    for (const scope of scopes.splice(0)) {
      scope.stop();
    }
  });

  it('hands the downloads to the open editor tab of the show, then closes this tab', async () => {
    const { onAdded } = openEditorTab(12);
    const { handOff } = useDownloadHandoff();

    await expect(handOff(12, [5, 6])).resolves.toBe(true);

    expect(onAdded).toHaveBeenCalledWith([5, 6]);
    expect(window.close).toHaveBeenCalledOnce();
  });

  it('stays open when no editor tab of the show answers', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const { onAdded } = openEditorTab(99);
    const { handOff } = useDownloadHandoff();

    const handingOff = handOff(12, [5]);
    await vi.advanceTimersByTimeAsync(1500);

    await expect(handingOff).resolves.toBe(false);
    expect(onAdded).not.toHaveBeenCalled();
    expect(window.close).not.toHaveBeenCalled();
  });

  it('hands the downloads to the new show that opened the Torrents tab, also after its first save', async () => {
    const showId = ref<number | null>(null);
    const editor = openEditorTab(showId);
    const otherEditor = openEditorTab(null);
    const { handOff } = useDownloadHandoff();

    editor.openTorrentsTab(DRAFT, 'https://anilist.co/anime/154587');
    const { draft } = getOpenedQuery();

    await expect(handOff(draft!, [5])).resolves.toBe(true);
    showId.value = 42;
    await expect(handOff(draft!, [6])).resolves.toBe(true);

    expect(editor.onAdded.mock.calls).toEqual([[[5]], [[6]]]);
    expect(otherEditor.onAdded).not.toHaveBeenCalled();
  });

  it("describes a new show in the Torrents tab's link, and searches the site that suits it", () => {
    openEditorTab(null).openTorrentsTab(DRAFT, 'https://anilist.co/anime/154587');

    expect(getOpenedQuery()).toEqual({
      draft: expect.any(String),
      draft_title: 'Frieren',
      draft_image: 'card.jpg',
      draft_template: 'https://anilist.co/anime/154587',
      q: 'Frieren',
      site: 'nekobt',
    });
  });

  it('names a saved show by its id', () => {
    openEditorTab(12).openTorrentsTab({ ...DRAFT, id: 12, entries: [] }, '');
    expect(getOpenedQuery()).toEqual({ show: '12', q: 'Frieren', site: undefined });
  });
});
