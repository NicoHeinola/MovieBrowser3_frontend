import type { CinemetaMeta } from '@/interfaces/api/models/CinemetaMeta';
import type { UncountedPaginatedResponse } from '@/interfaces/api/responses/UncountedPaginatedResponse';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { apiClient } from '@/plugins/api/apiClient';

import { cinemetaMetaService } from '../cinemetaMetaService';

vi.mock('@/plugins/api/apiClient', () => ({
  apiClient: {
    get: vi.fn(),
  },
}));

describe('cinemetaMetaService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('lists a page of a catalog with the query as params', async () => {
    const response = {
      data: [],
      links: { prev: null, next: null },
    } as unknown as UncountedPaginatedResponse<CinemetaMeta>;
    vi.mocked(apiClient.get).mockResolvedValue({ data: response });

    const query = { filter: { type: 'movie', catalog: 'top' }, page: { number: 1 } };

    await expect(cinemetaMetaService.list(query)).resolves.toBe(response);
    expect(apiClient.get).toHaveBeenCalledWith('cinemeta-metas', { params: query });
  });
});
