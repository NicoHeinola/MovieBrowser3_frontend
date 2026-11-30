import type { Show } from '@/interfaces/api/models/Show';
import type * as VueQuery from '@tanstack/vue-query';
import type { UnwrapRef } from 'vue';
import { QueryClient } from '@tanstack/vue-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DownloadStatus } from '@/enums/download/DownloadStatus';
import { ShowEntryType } from '@/enums/show/ShowEntryType';
import { TagType } from '@/enums/tag/TagType';
import { downloadFileService } from '@/services/download/downloadFileService';
import { showEntryService } from '@/services/show/showEntryService';
import { showEpisodeService } from '@/services/show/showEpisodeService';
import { showLinkService } from '@/services/show/showLinkService';
import { showService } from '@/services/show/showService';
import { tagService } from '@/services/tag/tagService';
import { deepClone } from '@/utils/common/clone/deepClone';
import { useShowDraftSave } from '../useShowDraftSave';

const queryClient = new QueryClient();

vi.mock('@tanstack/vue-query', async (importOriginal) => ({
  ...(await importOriginal<typeof VueQuery>()),
  useQueryClient: () => queryClient,
}));

vi.mock('@/services/show/showService', () => ({ showService: { create: vi.fn(), update: vi.fn() } }));
vi.mock('@/services/show/showTitleService', () => ({
  showTitleService: { create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));
vi.mock('@/services/show/showEntryService', () => ({
  showEntryService: { create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));
vi.mock('@/services/show/showEpisodeService', () => ({
  showEpisodeService: { create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));
vi.mock('@/services/download/downloadFileService', () => ({ downloadFileService: { update: vi.fn() } }));
vi.mock('@/services/tag/tagService', () => ({
  tagService: { create: vi.fn() },
}));
vi.mock('@/services/show/showLinkService', () => ({
  showLinkService: { create: vi.fn(), update: vi.fn(), remove: vi.fn() },
}));

/**
 * Builds a saved show with a season of two episodes and an empty movie entry.
 * @returns The show.
 */
const createShow = (): UnwrapRef<Show> =>
  ({
    id: 4,
    titles: [],
    tags: [],
    entries: [
      {
        id: 41,
        show_id: 4,
        type: ShowEntryType.Season,
        name: 'Season 1',
        sort_order: 0,
        episodes: [
          { id: 42, show_entry_id: 41, name: 'One', sequence_number: 0 },
          { id: 43, show_entry_id: 41, name: 'Movie', sequence_number: 1 },
        ],
      },
      { id: 44, show_id: 4, type: ShowEntryType.Movie, name: 'Movie', sort_order: 1, episodes: [] },
    ],
    outgoing_links: [],
    incoming_links: [],
  }) as unknown as UnwrapRef<Show>;

/**
 * Records the order of episode and entry requests.
 * @returns The list the requests are written to.
 */
const recordCalls = (): string[] => {
  const calls: string[] = [];

  vi.mocked(showEpisodeService.create).mockImplementation(async (entryId) => {
    calls.push(`create episode in ${entryId}`);
    return { id: 60 } as never;
  });
  vi.mocked(showEpisodeService.update).mockImplementation(async (id, request) => {
    calls.push(`update episode ${id} in ${request.show_entry_id}`);
    return {} as never;
  });
  vi.mocked(showEpisodeService.remove).mockImplementation(async (id) => {
    calls.push(`remove episode ${id}`);
  });
  vi.mocked(showEntryService.create).mockResolvedValue({ id: 50 } as never);
  vi.mocked(showEntryService.remove).mockImplementation(async (id) => {
    calls.push(`remove entry ${id}`);
  });

  return calls;
};

describe('useShowDraftSave', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('creates each new link tag once per name before the entries, and sends the saved tag ids', async () => {
    recordCalls();
    const savedShow = createShow();
    const draft = deepClone(savedShow);
    let lastTagId = 70;
    vi.mocked(tagService.create).mockImplementation(async ({ name }) => ({ id: ++lastTagId, name }));
    vi.mocked(showEntryService.update).mockResolvedValue({} as never);

    // Both entries get a new "Trailer" tag, typed with different case, and one link keeps a saved tag.
    const saved = { id: 9, name: 'MAL' };
    draft.entries![0]!.links = [
      { id: 0, url: 'https://a.example', tag_ids: [-1], tags: [{ id: -1, name: 'Trailer' }] },
      { id: 0, url: 'https://myanimelist.net', tag_ids: [9], tags: [saved] },
      { id: 0, url: 'https://c.example', tag_ids: [], tags: [] },
    ];
    draft.entries![1]!.links = [
      { id: 0, url: 'https://b.example', tag_ids: [-1], tags: [{ id: -1, name: 'trailer' }] },
    ];
    await useShowDraftSave().saveDraft(draft, savedShow);

    expect(tagService.create).toHaveBeenCalledTimes(1);
    expect(tagService.create).toHaveBeenCalledWith({ type: TagType.ShowEntryLink, name: 'Trailer' });
    const updateCalls = vi.mocked(showEntryService.update).mock.calls;
    const sentTagIds = updateCalls.map(([, entry]) => entry.links?.map((link) => link.tag_ids));
    expect(sentTagIds).toEqual([[[71], [9], []], [[71]]]);

    // A retry has nothing left to create
    await useShowDraftSave().saveDraft(draft, savedShow);
    expect(tagService.create).toHaveBeenCalledTimes(1);
  });

  it('sends the tag ids (categories) with the show, and only when they or the fields changed', async () => {
    recordCalls();
    const savedShow = createShow();
    savedShow.tags = [
      { id: 3, name: 'Action', icon: null },
      { id: 5, name: 'Drama', icon: 'mdi-drama-masks' },
    ];
    const draft = deepClone(savedShow);

    // The same categories in another order are no change
    draft.tags = [savedShow.tags[1]!, savedShow.tags[0]!];
    await useShowDraftSave().saveDraft(draft, savedShow);
    expect(showService.update).not.toHaveBeenCalled();

    draft.tags = [{ id: 7, name: 'Comedy', icon: null }, savedShow.tags[0]!];
    await useShowDraftSave().saveDraft(draft, savedShow);
    expect(showService.update).toHaveBeenCalledWith(4, expect.objectContaining({ tag_ids: [3, 7] }));
  });

  it('creates a new show with its categories, the new ones first', async () => {
    recordCalls();
    vi.mocked(showService.create).mockResolvedValue({ id: 8 } as never);
    vi.mocked(tagService.create).mockResolvedValue({ id: 9, name: 'Mecha', icon: 'mdi-robot' });
    const draft = {
      ...createShow(),
      id: 0,
      entries: [],
      tags: [
        { id: 5, name: 'Drama', icon: null },
        { id: -1, name: 'Mecha', icon: 'mdi-robot' },
      ],
    };

    await useShowDraftSave().saveDraft(draft, null);

    expect(tagService.create).toHaveBeenCalledWith({ type: TagType.Show, name: 'Mecha', icon: 'mdi-robot' });
    expect(showService.create).toHaveBeenCalledWith(expect.objectContaining({ tag_ids: [5, 9] }));
    expect(draft.id).toBe(8);
  });

  it('moves an episode to another entry instead of deleting it, even when its old entry goes', async () => {
    const calls = recordCalls();
    const savedShow = createShow();
    const draft = deepClone(savedShow);

    // The movie leaves Season 1 for a new entry of its own, and Season 1 goes away.
    const movedEpisode = draft.entries![0]!.episodes![1]!;
    const movie = { name: 'Movie', type: ShowEntryType.Movie, sort_order: 0, episodes: [movedEpisode] };
    draft.entries = [movie as never];
    await useShowDraftSave().saveDraft(draft, savedShow);

    expect(calls).toEqual(['update episode 43 in 50', 'remove entry 41', 'remove entry 44']);
  });

  it('uploads every new episode before deleting any, as a file added again can be one a delete removes', async () => {
    const calls = recordCalls();
    const savedShow = createShow();
    const draft = deepClone(savedShow);

    // The user removes the movie from Season 1 and adds its file to the movie entry as a new episode.
    const [season, movie] = draft.entries!;
    season!.episodes = [season!.episodes![0]!];
    movie!.episodes = [{ name: 'Movie', sequence_number: 0 } as never];
    await useShowDraftSave().saveDraft(draft, savedShow);

    expect(calls).toEqual(['create episode in 44', 'remove episode 43']);
  });

  it('moves an episode back after a failed save, as the first save already moved it', async () => {
    const calls = recordCalls();
    vi.mocked(showLinkService.create)
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValue({ id: 70 } as never);
    const savedShow = createShow();
    const draft = deepClone(savedShow);
    draft.outgoing_links = [{ target_show_id: 7 } as never];

    // Move the movie to its entry; the save fails after the move went through.
    const [season, movieEntry] = draft.entries!;
    const movedEpisode = season!.episodes!.pop()!;
    movieEntry!.episodes = [{ ...movedEpisode, sequence_number: 0 }];
    await expect(useShowDraftSave().saveDraft(draft, savedShow)).rejects.toThrow('fail');

    // The user moves it back to where it was and saves again.
    movieEntry!.episodes = [];
    season!.episodes!.push({ ...movedEpisode, sequence_number: 1 });
    await useShowDraftSave().saveDraft(draft, savedShow);

    expect(calls).toEqual(['update episode 43 in 44', 'update episode 43 in 41']);
  });

  it('counts episode progress while it saves, and clears it afterwards', async () => {
    recordCalls();
    const { episodeProgress, saveDraft } = useShowDraftSave();
    const progress: unknown[] = [];
    // Each request sees the progress of the ones before it.
    vi.mocked(showEpisodeService.update).mockImplementation(async () => {
      progress.push(episodeProgress.value);
      return {} as never;
    });
    vi.mocked(showEpisodeService.remove).mockImplementation(async () => {
      progress.push(episodeProgress.value);
    });
    const savedShow = createShow();
    const draft = deepClone(savedShow);

    draft.entries![0]!.episodes![0]!.name = 'One, renamed';
    draft.entries![0]!.episodes!.pop();
    await saveDraft(draft, savedShow);

    expect(progress).toEqual([
      { done: 0, total: 2, bytesTotal: 0, bytesLeft: 0, bytesCurrent: 0 },
      { done: 1, total: 2, bytesTotal: 0, bytesLeft: 0, bytesCurrent: 0 },
    ]);
    expect(episodeProgress.value).toBeNull();
  });

  it('counts down the video bytes left as each file finishes uploading', async () => {
    recordCalls();
    const { episodeProgress, saveDraft } = useShowDraftSave();
    const progress: unknown[] = [];
    // Each request sees the bytes left before it.
    vi.mocked(showEpisodeService.create).mockImplementation(async () => {
      progress.push(episodeProgress.value?.bytesLeft);
      return { id: 90 } as never;
    });
    vi.mocked(showEpisodeService.update).mockImplementation(async () => {
      progress.push(episodeProgress.value?.bytesLeft);
      return {} as never;
    });
    const savedShow = createShow();
    const draft = deepClone(savedShow);

    // Replace one file and add an episode with another.
    Object.assign(draft.entries![0]!.episodes![0]!, { file: new File(['a'.repeat(1000)], 'one.mkv') });
    const movieFile = new File(['b'.repeat(400)], 'movie.mkv');
    draft.entries![1]!.episodes = [{ name: 'Movie', sequence_number: 0, file: movieFile } as never];
    await saveDraft(draft, savedShow);

    expect(progress).toEqual([1400, 400]);
    expect(episodeProgress.value).toBeNull();
  });

  it('does not upload a file again when a save is retried after a later failure', async () => {
    const calls: string[] = [];
    let hasFailed = false;
    vi.mocked(showEpisodeService.create).mockImplementation(async (_entryId, request) => {
      calls.push(`create ${request.name} with file ${request.file !== undefined}`);

      // The third upload fails once.
      if (request.name === 'C' && !hasFailed) {
        hasFailed = true;
        throw new Error('fail');
      }

      return { id: calls.length, filename: `${request.name}.mkv`, has_video_file: true } as never;
    });
    vi.mocked(showEpisodeService.update).mockImplementation(async (id, request) => {
      calls.push(`update ${id} with file ${request.file !== undefined}`);
      return {} as never;
    });
    const savedShow = createShow();
    const draft = deepClone(savedShow);
    draft.entries![1]!.episodes = ['A', 'B', 'C'].map(
      (name, index) => ({ name, sequence_number: index, file: new File(['x'], `${name}.mkv`) }) as never,
    );

    await expect(useShowDraftSave().saveDraft(draft, savedShow)).rejects.toThrow('fail');
    // The uploaded episodes show the stored file instead of the pick.
    expect(draft.entries![1]!.episodes![0]).toMatchObject({ filename: 'A.mkv', has_video_file: true });
    await useShowDraftSave().saveDraft(draft, savedShow);

    expect(calls).toEqual([
      'create A with file true',
      'create B with file true',
      'create C with file true',
      'update 1 with file false',
      'update 2 with file false',
      'create C with file true',
    ]);
  });
  describe('torrent file picks', () => {
    it('sends the picks after the episodes, with the ids of new ones, and saves no episode for a pick', async () => {
      const calls = recordCalls();
      vi.mocked(downloadFileService.update).mockImplementation(async (downloadId, request) => {
        calls.push(`pick ${downloadId}: ${JSON.stringify(request)}`);
        return {} as never;
      });
      const savedShow = createShow();
      const draft = deepClone(savedShow);
      const [season] = draft.entries!;
      season!.episodes![0]!.download = { id: 9, file_index: 2, path: 'Batch/01.mkv' };
      const newEpisode = { name: 'Two', sequence_number: 2, download: { id: 9, file_index: 1, path: 'Batch/02.mkv' } };
      season!.episodes!.push(newEpisode as never);

      await useShowDraftSave().saveDraft(draft, savedShow);

      expect(calls).toEqual([
        'create episode in 41',
        'pick 9: {"show_id":4,"files":[{"index":1,"episode_id":60},{"index":2,"episode_id":42}]}',
      ]);
    });

    it('sends an empty list when every pick of a download is dropped, and nothing for a deleted episode', async () => {
      recordCalls();
      const savedShow = createShow();
      const [first, second] = savedShow.entries![0]!.episodes!;
      first!.download = { id: 9, file_index: 2, path: 'a.mkv', status: DownloadStatus.Downloading };
      second!.download = { id: 7, file_index: 0, path: 'b.mkv', status: DownloadStatus.Downloading };
      const draft = deepClone(savedShow);
      draft.entries![0]!.episodes![0]!.download = null;
      draft.entries![0]!.episodes!.splice(1, 1);

      await useShowDraftSave().saveDraft(draft, savedShow);

      expect(vi.mocked(downloadFileService.update).mock.calls).toEqual([[9, { show_id: 4, files: [] }]]);
    });

    it('sends nothing when a deleted or replaced episode already had its file', async () => {
      recordCalls();
      const savedShow = createShow();
      const [first, second] = savedShow.entries![0]!.episodes!;
      const imported = { path: 'a.mkv', status: DownloadStatus.Completed, imported_at: '2026-11-23T19:32:00Z' };
      first!.download = { id: 9, file_index: 2, ...imported };
      second!.download = { id: 9, file_index: 3, ...imported };
      const draft = deepClone(savedShow);
      // A better release from another torrent
      draft.entries![0]!.episodes![0]!.download = { id: 12, file_index: 0, path: 'b.mkv' };
      draft.entries![0]!.episodes!.splice(1, 1);

      await useShowDraftSave().saveDraft(draft, savedShow);

      expect(vi.mocked(downloadFileService.update).mock.calls).toEqual([
        [12, { show_id: 4, files: [{ index: 0, episode_id: 42 }] }],
      ]);
    });

    it('sends both downloads when two episodes swap their files', async () => {
      recordCalls();
      const savedShow = createShow();
      const [first, second] = savedShow.entries![0]!.episodes!;
      first!.download = { id: 9, file_index: 2, path: 'a.mkv', status: DownloadStatus.Downloading };
      second!.download = { id: 12, file_index: 0, path: 'b.mkv', status: DownloadStatus.Downloading };
      const draft = deepClone(savedShow);
      const [draftFirst, draftSecond] = draft.entries![0]!.episodes!;
      [draftFirst!.download, draftSecond!.download] = [draftSecond!.download, draftFirst!.download];

      await useShowDraftSave().saveDraft(draft, savedShow);

      expect(vi.mocked(downloadFileService.update).mock.calls).toEqual([
        [12, { show_id: 4, files: [{ index: 0, episode_id: 42 }] }],
        [9, { show_id: 4, files: [{ index: 2, episode_id: 43 }] }],
      ]);
    });

    it('sends the pick of an episode that also moved to another entry', async () => {
      recordCalls();
      const savedShow = createShow();
      const draft = deepClone(savedShow);
      const [season, movie] = draft.entries!;
      const [moved] = season!.episodes!.splice(1, 1);
      movie!.episodes!.push({ ...moved!, download: { id: 9, file_index: 2, path: 'a.mkv' } });

      await useShowDraftSave().saveDraft(draft, savedShow);

      expect(vi.mocked(downloadFileService.update).mock.calls).toEqual([
        [9, { show_id: 4, files: [{ index: 2, episode_id: 43 }] }],
      ]);
    });

    it('sends nothing when the picks did not change', async () => {
      recordCalls();
      const savedShow = createShow();
      const [first] = savedShow.entries![0]!.episodes!;
      first!.download = { id: 9, file_index: 2, path: 'a.mkv', status: DownloadStatus.Downloading };
      const draft = deepClone(savedShow);
      draft.entries![0]!.episodes![0]!.name = 'Renamed';

      await useShowDraftSave().saveDraft(draft, savedShow);

      expect(downloadFileService.update).not.toHaveBeenCalled();
    });
  });
});
