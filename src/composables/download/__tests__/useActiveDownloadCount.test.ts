import type { Component } from 'vue';

import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query';
import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent } from 'vue';

import { downloadService } from '@/services/download/downloadService';
import { useActiveDownloadCount } from '../useActiveDownloadCount';
import { useDownloadsQuery } from '../useDownloadsQuery';

const snackbar = { showAPIErrorSnackbar: vi.fn() };

vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({ useCommonSnackbar: () => snackbar }));
vi.mock('@/services/download/downloadService', () => ({ downloadService: { list: vi.fn() } }));

/**
 * Mounts a component that only runs a composable, and waits for its read.
 * @param queryClient - The cache the components share.
 * @param setup - The composable.
 * @returns Nothing.
 */
const run = async (queryClient: QueryClient, setup: () => unknown): Promise<void> => {
  const component: Component = defineComponent({
    setup: () => {
      setup();

      return () => null;
    },
  });

  mount(component, { global: { plugins: [[VueQueryPlugin, { queryClient }]] } });
  await flushPromises();
};

describe('useActiveDownloadCount', () => {
  const error = new Error('qBittorrent is closed');
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(downloadService.list).mockRejectedValue(error);
    queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  });

  it('says nothing when the read fails', async () => {
    await run(queryClient, () => useActiveDownloadCount());

    expect(downloadService.list).toHaveBeenCalled();
    expect(snackbar.showAPIErrorSnackbar).not.toHaveBeenCalled();
  });

  it('leaves the list to report the failure, also after the count failed first', async () => {
    await run(queryClient, () => useActiveDownloadCount());
    await run(queryClient, () => useDownloadsQuery());

    expect(snackbar.showAPIErrorSnackbar).toHaveBeenCalledWith(error);
  });
});
