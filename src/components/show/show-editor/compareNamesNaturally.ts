/**
 * Compares two names in natural order, so `Episode 2` comes before `Episode 10`. Case and accents don't count.
 * @param a - One name.
 * @param b - The other.
 * @returns A negative number when `a` comes first, a positive one when `b` does, and 0 when they are equal.
 */
export const compareNamesNaturally = (a: string, b: string): number =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
