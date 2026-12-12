import { describe, expect, it, vi } from 'vitest';
import { reactive } from 'vue';

import { useDownloadLink } from '../useDownloadLink';

const route = reactive<{ query: Record<string, string | string[]> }>({ query: {} });

vi.mock('vue-router', () => ({ useRoute: () => route, useRouter: () => ({ replace: vi.fn() }) }));

describe('useDownloadLink', () => {
  it('reads the download ids in the link and skips values that are no download id', () => {
    route.query = { download: ['3', '0', '', '-1', '1e3', 'abc', '12'] };

    const { linkedIds } = useDownloadLink();

    expect(linkedIds.value).toEqual([3, 12]);
  });
});
