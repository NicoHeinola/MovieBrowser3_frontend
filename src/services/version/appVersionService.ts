import type { AppVersion } from '@/interfaces/api/models/AppVersion';

import { apiClient } from '@/plugins/api/apiClient';

/**
 * Gets the running backend version and the newest released versions of both halves of the app.
 * @param isRefresh - Makes the backend ask GitHub now, instead of reusing its last answer.
 * @returns The app version.
 */
const get = async (isRefresh = false): Promise<AppVersion> => {
  // The API reads 1 as true, but not the text "true"
  const response = await apiClient.get<AppVersion>('app-version', { params: isRefresh ? { refresh: 1 } : {} });

  return response.data;
};

export const appVersionService = {
  get,
};
