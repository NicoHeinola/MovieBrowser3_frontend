import { QueryClient } from '@tanstack/vue-query';
import { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { DownloadQueryKey } from '@/enums/download/downloadQueryKey';
import { downloadService } from '@/services/download/downloadService';
import { useDownloadCreate } from '../useDownloadCreate';

const snackbar = { showAPIErrorSnackbar: vi.fn() };
const retryDownload = vi.fn();
let queryClient: QueryClient;

vi.mock('@tanstack/vue-query', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useQueryClient: () => queryClient,
}));
vi.mock('vue-i18n', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useI18n: () => ({ t: (key: string) => key }),
}));
vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({ useCommonSnackbar: () => snackbar }));
vi.mock('@/services/download/downloadService', () => ({ downloadService: { create: vi.fn() } }));
vi.mock('../useDownloadRetry', () => ({ useDownloadRetry: () => ({ retryDownload }) }));

/**
 * The backend's answer to a torrent that already is a download.
 * @returns The error.
 */
const createExistsError = (): AxiosError =>
  new AxiosError('exists', undefined, undefined, undefined, {
    status: 409,
    data: { code: 'download_exists', params: { download_id: '7' } },
  } as never);

describe('useDownloadCreate', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    queryClient = new QueryClient();
  });

  it('adds a new torrent without going over it', async () => {
    vi.mocked(downloadService.create).mockResolvedValue({ id: 3 } as never);

    expect(await useDownloadCreate().createDownload({ magnet_url: 'magnet:' })).toBe(3);
    expect(retryDownload).not.toHaveBeenCalled();
  });

  it('reads the active download count again after adding a torrent', async () => {
    vi.mocked(downloadService.create).mockResolvedValue({ id: 3 } as never);
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');

    await useDownloadCreate().createDownload({ magnet_url: 'magnet:' });

    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: [DownloadQueryKey.ActiveDownloadCount] });
  });

  it('checks a torrent again that was added before', async () => {
    vi.mocked(downloadService.create).mockRejectedValue(createExistsError());

    expect(await useDownloadCreate().createDownload({ magnet_url: 'magnet:' })).toBe(7);
    expect(retryDownload).toHaveBeenCalledWith(7, 'download.restarted');
    expect(snackbar.showAPIErrorSnackbar).not.toHaveBeenCalled();
  });

  it('keeps the dialog open when adding fails', async () => {
    vi.mocked(downloadService.create).mockRejectedValue(new Error('closed'));

    expect(await useDownloadCreate().createDownload({ magnet_url: 'magnet:' })).toBeNull();
    expect(snackbar.showAPIErrorSnackbar).toHaveBeenCalledOnce();
  });

  it('adds several torrents, skipping failures and repeats, while staying busy throughout', async () => {
    const busyStates: boolean[] = [];
    const { createDownloads, isCreating } = useDownloadCreate();

    vi.mocked(downloadService.create).mockImplementation(async (request) => {
      busyStates.push(isCreating.value);

      if (request.magnet_url === 'magnet:fail') {
        throw new Error('closed');
      }

      return { id: request.magnet_url === 'magnet:b' ? 4 : 3 } as never;
    });

    const ids = await createDownloads([
      { magnet_url: 'magnet:a' },
      { magnet_url: 'magnet:fail' },
      { magnet_url: 'magnet:b' },
      { magnet_url: 'magnet:a' },
    ]);

    expect(ids).toEqual([3, 4]);
    expect(busyStates).toEqual([true, true, true, true]);
    expect(isCreating.value).toBe(false);
    expect(snackbar.showAPIErrorSnackbar).toHaveBeenCalledOnce();
  });
});
