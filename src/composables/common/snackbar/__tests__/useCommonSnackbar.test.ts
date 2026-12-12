import type { SnackbarDismissReason } from '@/interfaces/common/snackbar/SnackbarDismissReason';
import { flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useCommonSnackbar } from '../useCommonSnackbar';

const showSnackbar = vi.fn();
/** Closes each toast that is on screen. */
let dismissals: (() => void)[] = [];

vi.mock('@/composables/common/snackbar/useSnackbar', () => ({ useSnackbar: () => ({ showSnackbar }) }));
vi.mock('@/utils/common/api/getApiErrorMessage', () => ({
  getApiErrorMessage: (error: Error) => error.message,
}));

describe('useCommonSnackbar', () => {
  beforeEach(async () => {
    for (const dismiss of dismissals) dismiss();
    await flushPromises();
    dismissals = [];
    showSnackbar.mockReset();
    showSnackbar.mockImplementation(
      () => new Promise<SnackbarDismissReason>((resolve) => dismissals.push(() => resolve('dismissed'))),
    );
  });

  it('shows one toast when several callers get the same API error', () => {
    const first = useCommonSnackbar().showAPIErrorSnackbar(new Error('qBittorrent is down'));
    const second = useCommonSnackbar().showAPIErrorSnackbar(new Error('qBittorrent is down'));

    expect(showSnackbar).toHaveBeenCalledTimes(1);
    expect([first, second]).toEqual(['qBittorrent is down', 'qBittorrent is down']);
  });

  it('shows a toast for each different API error', () => {
    const { showAPIErrorSnackbar } = useCommonSnackbar();

    showAPIErrorSnackbar(new Error('qBittorrent is down'));
    showAPIErrorSnackbar(new Error('The show is gone'));

    expect(showSnackbar).toHaveBeenCalledTimes(2);
  });

  it('shows the error again once its toast is closed', async () => {
    const { showAPIErrorSnackbar } = useCommonSnackbar();

    showAPIErrorSnackbar(new Error('qBittorrent is down'));
    dismissals[0]!();
    await flushPromises();
    showAPIErrorSnackbar(new Error('qBittorrent is down'));

    expect(showSnackbar).toHaveBeenCalledTimes(2);
  });
});
