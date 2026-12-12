import type { OutsideTorrentSearchSettings } from './OutsideTorrentSearchSettings';
import type { OutsideTorrentSite } from './OutsideTorrentSite';

import { getDefaultOutsideTorrentSearchSettings } from './getDefaultOutsideTorrentSearchSettings';

/**
 * Picks a stored value when it is one of the allowed ones.
 * @param value - The stored value, of any shape.
 * @param allowed - The values the app still offers.
 * @param fallback - The value to use otherwise.
 * @returns The stored value or the fallback.
 */
const pick = (value: unknown, allowed: string[], fallback: string): string =>
  typeof value === 'string' && allowed.includes(value) ? value : fallback;

/**
 * Reads the settings this browser stored for a site, field by field. A field that is missing (stored before it
 * existed), of another shape or no longer offered (a removed mirror, sort or option) gets its default, so a stale
 * value never reaches the site or shows up with nothing picked.
 * @param stored - What localStorage held, parsed.
 * @param site - The site, which lists the values it offers.
 * @returns Settings with only values the site offers.
 */
export const getValidOutsideTorrentSearchSettings = (
  stored: unknown,
  site: OutsideTorrentSite,
): OutsideTorrentSearchSettings => {
  // Anything that isn't an object reads as an empty one, so every field below falls back
  const asRecord = (value: unknown): Partial<Record<string, unknown>> =>
    typeof value === 'object' && value !== null ? (value as Partial<Record<string, unknown>>) : {};
  const settings = asRecord(stored);
  const filters = asRecord(settings.filters);
  const defaults = getDefaultOutsideTorrentSearchSettings(site);

  return {
    mirror: pick(
      settings.mirror,
      site.mirrors.map((mirror) => mirror.host),
      defaults.mirror,
    ),
    sort: pick(
      settings.sort,
      site.sortOptions.map((option) => option.value),
      defaults.sort,
    ),
    filters: Object.fromEntries(
      site.filters.map((filter) => [
        filter.key,
        pick(
          filters[filter.key],
          filter.options.map((option) => option.value),
          filter.defaultValue,
        ),
      ]),
    ),
  };
};
