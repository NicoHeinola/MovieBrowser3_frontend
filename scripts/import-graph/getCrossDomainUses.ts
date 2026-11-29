import type { ImportGraph } from './createImportGraph.ts';
import { COMPONENT_FOLDERS } from './componentFolders.ts';

/** The features each feature uses from other domains, keyed by the user (`show/show-editor`). */
export type CrossDomainUses = Record<string, string[]>;

/**
 * Lists which feature uses a feature of another domain: `show/show-editor` uses `tag/tag-autocomplete`. Features are
 * the component namespaces of a domain, so uses of `common` and `app` don't count.
 * @param graph - The import graph of the app.
 * @returns The used features of each user, both sorted.
 */
export const getCrossDomainUses = ({ appImports, getUnit, isFeature }: ImportGraph): CrossDomainUses => {
  const usesByUser = new Map<string, Set<string>>();

  for (const { from, target } of appImports) {
    const userUnit = getUnit(from);
    const usedUnit = getUnit(target);

    if (!isFeature(userUnit) || !isFeature(usedUnit)) {
      continue;
    }

    // A feature's name is its path below `components`, and its domain is the first part of that name.
    const user = userUnit.slice(COMPONENT_FOLDERS.root.length);
    const used = usedUnit.slice(COMPONENT_FOLDERS.root.length);

    if (user.split('/', 1)[0] === used.split('/', 1)[0]) {
      continue;
    }

    usesByUser.set(user, (usesByUser.get(user) ?? new Set<string>()).add(used));
  }

  return Object.fromEntries(
    [...usesByUser.keys()].toSorted().map((user) => [user, [...(usesByUser.get(user) ?? [])].toSorted()]),
  );
};
