import type { OutsideTorrentSiteMirror } from './OutsideTorrentSiteMirror';

import { getEnvArray } from '@/utils/common/env/getEnvArray';

/**
 * Reads a site's mirrors from a `VITE_*` key. Which mirrors work changes from day to day, so the list is
 * configuration rather than code.
 * @param envKey - The key, such as `VITE_NYAA_MIRRORS`. It lists the mirror addresses, the default first.
 * @returns The mirrors, in the listed order.
 */
export const getOutsideTorrentSiteMirrors = (envKey: string): OutsideTorrentSiteMirror[] =>
  getEnvArray(envKey).map((address) => {
    const url = new URL(address);

    return { host: url.host, url: url.origin };
  });
