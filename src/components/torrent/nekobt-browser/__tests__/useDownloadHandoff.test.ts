import type { EffectScope } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { effectScope } from 'vue';

import { useDownloadHandoffReceiver } from '@/pages/admin/show-edit/useDownloadHandoffReceiver';
import { useDownloadHandoff } from '../useDownloadHandoff';

const push = vi.fn();

vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }));

const scopes: EffectScope[] = [];

/**
 * Opens an editor tab's receiver for a show, as the show editor page does.
 * @param showId - The edited show.
 * @returns The receiver's follow callback.
 */
const openEditorTab = (showId: number) => {
  const follow = vi.fn(async () => {});
  const scope = effectScope();
  scopes.push(scope);
  scope.run(() => useDownloadHandoffReceiver(showId, follow));

  return follow;
};

describe('useDownloadHandoff', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.spyOn(window, 'close').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    for (const scope of scopes.splice(0)) {
      scope.stop();
    }
  });

  it('hands the downloads to the open editor tab of the show, then closes this tab', async () => {
    const follow = openEditorTab(12);
    // jsdom can't close a window, so it stays open, as a tab the user opened would
    const { handOff } = useDownloadHandoff();

    await handOff(12, [5, 6]);

    expect(follow).toHaveBeenCalledWith([5, 6]);
    expect(window.close).toHaveBeenCalledOnce();
    expect(push).toHaveBeenCalledWith({
      name: 'admin-show-edit',
      params: { showId: 12 },
      query: { download: ['5', '6'] },
    });
  });

  it('opens the editor here when no editor tab of the show answers', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const otherShowFollow = openEditorTab(99);
    const { handOff } = useDownloadHandoff();

    const handingOff = handOff(12, [5]);
    await vi.advanceTimersByTimeAsync(1500);
    await handingOff;

    expect(otherShowFollow).not.toHaveBeenCalled();
    expect(window.close).not.toHaveBeenCalled();
    expect(push).toHaveBeenCalledWith({ name: 'admin-show-edit', params: { showId: 12 }, query: { download: ['5'] } });
  });
});
