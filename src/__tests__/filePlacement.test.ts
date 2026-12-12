import { describe, expect, it } from 'vitest';

import { COMPONENT_FOLDERS } from '../../scripts/import-graph/componentFolders';
import { createImportGraph } from '../../scripts/import-graph/createImportGraph';
import { readSources } from '../../scripts/import-graph/readSources';

/** The modules of the app and the imports between them. Tests don't count as users. */
const { sources, paths, appImports, testImports, getUnit, isNamespace, isFeature, resolveImport } =
  createImportGraph(readSources());

/** Common namespaces that every page reaches through something else, or that a rule tells every list to use. */
const APP_WIDE_COMMON_NAMESPACES = new Set<string>([
  // Every page opens it through `useConfirmDialog`.
  '/src/components/common/confirm-dialog',
  // `vue.md` tells every table and long list to put its hover hints in one shared tooltip.
  '/src/components/common/shared-tooltip',
  // The same for a menu that the rows of a table open: one shared menu, not a `v-menu` per row.
  '/src/components/common/shared-menu',
]);

/**
 * Files in a feature folder that other features may use, because they describe that folder's component. Props types,
 * barrels and components are always public and need no entry.
 */
const PUBLIC_FEATURE_FILES = new Set<string>();

/** Subfolder names that sort files by kind instead of by part. They would rebuild the global layers inside a folder. */
const KIND_FOLDER_NAMES = new Set<string>([
  'common',
  'components',
  'composables',
  'constants',
  'data',
  'enums',
  'helpers',
  'interfaces',
  'lib',
  'parts',
  'shared',
  'types',
  'utils',
]);

/** The global layers whose domain folders get sliced: a file with one owner moves to that owner. */
const GLOBAL_LAYERS = new Set<string>(['utils', 'data', 'interfaces', 'composables', 'enums']);

/** The layers that have a `common/` folder for generic code: the global layers and the components. */
const COMMON_LAYERS = new Set<string>([...GLOBAL_LAYERS, 'components']);

/** The common layers plus services and stores. Every folder in them is `common/` or a domain. */
const SORTED_LAYERS = new Set<string>([...COMMON_LAYERS, 'services', 'stores']);

/** The folder of each common layer that holds generic code. It knows no domain, so its files stay global. */
const COMMON_FOLDER = 'common';

/**
 * The domains of the app. Every folder of a sorted layer, other than `common/`, names one of them. A file in one of
 * them that only one owner uses moves to that owner: a component folder or a page.
 */
const DOMAIN_FOLDERS = new Set<string>([
  'anime',
  'app',
  'auth',
  'backup',
  'changelog',
  'cli',
  'dashboard',
  'discover',
  'download',
  'home-banner',
  'locale',
  'mal',
  'setting',
  'setup',
  'show',
  'tag',
  'torrent',
  'user',
  'version',
  'video',
  'video-file',
  'website',
]);

/** The units that import each module, keyed by its path. A unit that imports itself doesn't count. */
const usersByPath = new Map<string, Set<string>>();

for (const { from, target } of appImports) {
  if (getUnit(target) === getUnit(from)) {
    continue;
  }

  const users = usersByPath.get(target) ?? new Set<string>();
  users.add(getUnit(from));
  usersByPath.set(target, users);
}

/**
 * Names a namespace's primary component: the folder name in PascalCase, such as `ShowEditor` for `show-editor`.
 * @param namespace - The namespace folder.
 * @returns The component name, without `.vue`.
 */
const getPrimaryComponentName = (namespace: string): string =>
  (namespace.split('/').pop() ?? '')
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');

/**
 * Splits a path into its layer and the folder below it: `/src/utils/show/x.ts` gives `utils` and `show`.
 * @param path - A `/src/...` path.
 * @returns The layer and the folder, empty when the path has none.
 */
const getLayerFolder = (path: string): { layer: string; folder: string } => {
  const [layer = '', folder = ''] = path.split('/').slice(2, 4);

  return { layer, folder };
};

/**
 * Tells whether a file sits in a domain folder of a global layer, so it moves to its owner when it has one.
 * Query key files in a global layer count too, also in `common/`: a key that one feature uses belongs to that feature.
 * @param path - The file's `/src/...` path.
 * @returns Whether the file is a domain file.
 */
const isDomainFile = (path: string): boolean => {
  const { layer, folder } = getLayerFolder(path);

  if (!GLOBAL_LAYERS.has(layer) || (layer === 'interfaces' && folder === 'api')) {
    return false;
  }

  return path.endsWith('QueryKey.ts') || DOMAIN_FOLDERS.has(folder);
};

/**
 * Reads which file each name of a barrel comes from.
 * @param barrel - The barrel's path.
 * @returns The file of each exported name.
 */
const getBarrelFiles = (barrel: string): Map<string, string> => {
  const files = new Map<string, string>();

  for (const match of (sources[barrel] ?? '').matchAll(
    /\bexport\s+(?:type\s+)?\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g,
  )) {
    const file = resolveImport(barrel, match[2] ?? '');

    for (const part of (match[1] ?? '')
      .split(',')
      .map((name) => name.trim())
      .filter((name) => name !== '')) {
      if (file !== null) {
        files.set(part.split(/\s+as\s+/).pop() ?? part, file);
      }
    }
  }

  return files;
};

/** One use of a file from outside its unit. Barrel imports count for the file each name comes from. */
interface FileUse {
  /** The importing module. */
  from: string;
  /** Whether the use takes types only. */
  isTypeOnly: boolean;
}

/** The uses of each file from outside its unit, keyed by the file's path. */
const usesByFile = new Map<string, FileUse[]>();

for (const { from, target, names, isTypeOnly } of appImports) {
  if (getUnit(from) === getUnit(target)) {
    continue;
  }

  // A barrel import uses the files behind the names it takes. A `*` import uses the barrel as a whole.
  const barrelFiles = target.endsWith('/index.ts') && isNamespace(getUnit(target)) ? getBarrelFiles(target) : null;
  const files =
    barrelFiles === null || names.includes('*')
      ? [target]
      : names.map((name) => barrelFiles.get(name)).filter((file): file is string => file !== undefined);

  for (const file of files) {
    usesByFile.set(file, [...(usesByFile.get(file) ?? []), { from, isTypeOnly }]);
  }
}

/**
 * Tells whether a unit only mounts a namespace when it uses a file of it. The unit is a page, an `app` part or `App.vue`
 * that renders the namespace, and it uses the file from its `.vue` files or for types only. A page's own composable or
 * helper that takes the file's code makes the page a second owner instead, so the file stays shared.
 * @param namespace - The namespace that owns the file.
 * @param unit - The unit that uses the file.
 * @param uses - The unit's uses of the file.
 * @returns Whether the unit only mounts the namespace.
 */
const isOnlyMountedBy = (namespace: string, unit: string, uses: FileUse[]): boolean => {
  const isMounter = unit.startsWith('/src/pages/') || unit.startsWith(COMPONENT_FOLDERS.app) || unit === '/src/App.vue';

  return (
    isMounter &&
    getNamespaceUsers(namespace).includes(unit) &&
    uses.every(({ from, isTypeOnly }) => isTypeOnly || from.endsWith('.vue'))
  );
};

/**
 * Finds the one owner of a file from its uses.
 * @param path - The file's path.
 * @returns A page that is the only user, or a component namespace that every other user only mounts. Otherwise null.
 */
const getOwner = (path: string): string | null => {
  const uses = usesByFile.get(path) ?? [];
  const users = [...new Set<string>(uses.map(({ from }) => getUnit(from)))];
  const [onlyUser] = users;

  if (users.length === 1 && onlyUser !== undefined && (isNamespace(onlyUser) || onlyUser.startsWith('/src/pages/'))) {
    return onlyUser;
  }

  // Several users: one namespace owns the file when every other user only mounts it, such as a show editor's page.
  const owners = users.filter(
    (candidate) =>
      isNamespace(candidate) &&
      users.every(
        (user) =>
          user === candidate ||
          isOnlyMountedBy(
            candidate,
            user,
            uses.filter(({ from }) => getUnit(from) === user),
          ),
      ),
  );

  return owners.length === 1 ? (owners[0] ?? null) : null;
};

/**
 * Reads the names a barrel exports.
 * @param source - The barrel's source.
 * @returns The exported names, as outside code imports them.
 */
const getBarrelExports = (source: string): string[] =>
  [...source.matchAll(/\bexport\s+(?:type\s+)?\{([^}]*)\}/g)].flatMap((match) =>
    (match[1] ?? '')
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part !== '')
      .map((part) => part.split(/\s+as\s+/).pop() ?? part),
  );

/**
 * Collects the units that import any module of a namespace.
 * @param namespace - The namespace folder.
 * @returns The importing units, sorted.
 */
const getNamespaceUsers = (namespace: string): string[] => {
  const users = new Set<string>();

  for (const [path, pathUsers] of usersByPath) {
    if (getUnit(path) === namespace) {
      for (const user of pathUsers) {
        users.add(user);
      }
    }
  }

  return [...users].toSorted();
};

/**
 * Lists the component namespaces below a folder.
 * @param folder - A folder of `src/components`, such as `/src/components/common/`.
 * @returns The namespace folders, sorted.
 */
const getNamespaces = (folder: string): string[] =>
  [...new Set<string>([...paths].filter((path) => path.startsWith(folder)).map((path) => getUnit(path)))].toSorted();

/**
 * Names where a single-use part should go: its user's folder.
 * @param part - The part's namespace or path.
 * @param user - The one unit that uses it.
 * @returns The message for the failure list.
 */
const describeMove = (part: string, user: string): string => {
  const userFolder = paths.has(user) ? user.slice(0, user.lastIndexOf('/')) : user;

  return `${part}: only ${user} uses it. Move it into ${userFolder}.`;
};

/**
 * Says what to do with a namespace that has no user or one user.
 * @param namespace - The namespace folder.
 * @param users - The units that use it.
 * @returns The message for the failure list.
 */
const describeNamespace = (namespace: string, users: string[]): string => {
  const [user] = users;

  if (user === undefined) {
    return `${namespace}: nothing imports it. Remove it.`;
  }

  return describeMove(namespace, user);
};

describe('barrels', () => {
  it('exports only what code outside the folder imports', () => {
    const unused = [...paths]
      .filter((path) => path.endsWith('/index.ts') && isNamespace(getUnit(path)))
      .flatMap((barrel) => {
        // The names that outside code takes from this barrel. A `*` import takes all of them.
        const imported = new Set<string>(
          appImports
            .filter(({ from, target }) => target === barrel && getUnit(from) !== getUnit(barrel))
            .flatMap(({ names }) => names),
        );

        return getBarrelExports(sources[barrel] ?? '')
          .filter((name) => !imported.has(name) && !imported.has('*'))
          .map((name) => `${barrel}: nothing outside the folder imports ${name}. Remove it from the barrel.`);
      });

    expect(unused).toEqual([]);
  });

  it('is the only way into a component folder from outside', () => {
    const bypasses = appImports
      .filter(({ from, target }) => isNamespace(getUnit(target)) && getUnit(from) !== getUnit(target))
      .filter(({ target }) => !target.endsWith('/index.ts'))
      .map(({ from, target }) => `${from}: imports ${target}. Import it from ${getUnit(target)} instead.`);

    expect(bypasses).toEqual([]);
  });

  it('is never imported from inside its own folder', () => {
    // Inside a folder, files import each other by relative path. Through the barrel, they would import themselves.
    const ownImports = [...appImports, ...testImports]
      .filter(({ target }) => target.endsWith('/index.ts') && isNamespace(getUnit(target)))
      .filter(({ from, target }) => getUnit(from) === getUnit(target))
      .map(({ from, target }) => `${from}: imports its own barrel ${target}. Import the file by its path instead.`);

    expect(ownImports).toEqual([]);
  });
});

describe('single-use parts', () => {
  it('finds every component namespace by its barrel or primary component', () => {
    // Domain folders hold only folders. A module straight in a domain folder would turn it into one namespace, and its
    // namespaces into subfolders, so the other checks would miss the imports between them.
    const unnamed = [...new Set<string>([...paths].map((path) => getUnit(path)))]
      .filter((unit) => isNamespace(unit))
      .filter((unit) => !paths.has(`${unit}/index.ts`) && !paths.has(`${unit}/${getPrimaryComponentName(unit)}.vue`))
      .map((unit) => `${unit}: holds files but has no index.ts or ${getPrimaryComponentName(unit)}.vue.`);

    expect(unnamed).toEqual([]);
  });

  it('groups the parts of a component in one level of subfolders named after the part', () => {
    const badFolders = [...paths]
      .filter((path) => isNamespace(getUnit(path)))
      .flatMap((path) => {
        const [subfolder, ...rest] = path.slice(getUnit(path).length + 1).split('/');

        if (rest.length === 0 || subfolder === undefined) {
          return [];
        }

        if (rest.length > 1) {
          return [`${path}: subfolders go one level deep. Move it up into ${getUnit(path)}/${subfolder}.`];
        }

        if (KIND_FOLDER_NAMES.has(subfolder)) {
          return [`${path}: ${subfolder}/ names a kind of file. Name the subfolder after the part, such as entries/.`];
        }

        return rest[0] === 'index.ts' ? [`${path}: a subfolder is private and has no barrel.`] : [];
      });

    expect(badFolders).toEqual([]);
  });

  it('keeps common namespaces that fewer than two others use next to their user', () => {
    const misplaced = getNamespaces(COMPONENT_FOLDERS.common)
      .filter((namespace) => !APP_WIDE_COMMON_NAMESPACES.has(namespace))
      .map((namespace) => ({ namespace, users: getNamespaceUsers(namespace) }))
      .filter(({ users }) => users.length < 2)
      .map(({ namespace, users }) => describeNamespace(namespace, users));

    expect(misplaced).toEqual([]);
  });

  it('keeps feature namespaces that only one other feature uses next to it', () => {
    // Pages, the app frame, App.vue, common components and composables put features together. A feature they use stays.
    const misplaced = getNamespaces(COMPONENT_FOLDERS.root)
      .filter((namespace) => isFeature(namespace))
      .map((namespace) => ({ namespace, users: getNamespaceUsers(namespace) }))
      .filter(({ users }) => users.length === 0 || (users.length === 1 && isFeature(users[0] ?? '')))
      .map(({ namespace, users }) => describeNamespace(namespace, users));

    expect(misplaced).toEqual([]);
  });
});

describe('vertical slices', () => {
  it('sorts every folder of the sorted layers into common/ or a domain folder', () => {
    // A new folder needs one decision: is it generic code for common/, or a domain that DOMAIN_FOLDERS names?
    const unsorted = [...paths]
      .map((path) => getLayerFolder(path))
      .filter(({ layer, folder }) => SORTED_LAYERS.has(layer) && !(layer === 'interfaces' && folder === 'api'))
      .filter(({ layer, folder }) => !(folder === COMMON_FOLDER && COMMON_LAYERS.has(layer)))
      .filter(({ folder }) => !DOMAIN_FOLDERS.has(folder))
      .map(({ layer, folder }) => ({ layer, folder: `/src/${layer}/${folder}` }))
      .filter(({ folder }, index, folderList) => folderList.findIndex((found) => found.folder === folder) === index)
      .map(({ layer, folder }) => {
        // Services and stores have no common/ folder, so their files always go in a domain folder.
        const target = COMMON_LAYERS.has(layer) ? 'common/ or a domain folder' : 'a domain folder';

        return /\.(?:ts|vue)$/.test(folder)
          ? `${folder}: move the file into ${target} of its layer.`
          : `${folder}: move it into ${target}, and add a new domain's name to DOMAIN_FOLDERS.`;
      });

    expect(unsorted).toEqual([]);
  });

  it('keeps every file in common/ in a folder that names no domain', () => {
    // Lint only sees imports. A domain's code that imports nothing of its domain would still fit in common/ otherwise.
    const misplaced = [...paths]
      .filter((path) => COMMON_LAYERS.has(getLayerFolder(path).layer) && getLayerFolder(path).folder === COMMON_FOLDER)
      .map((path) => ({ path, parts: path.split('/').slice(4) }))
      .filter(({ parts }) => parts.length < 2 || DOMAIN_FOLDERS.has(parts[0] ?? ''))
      .map(({ path, parts }) =>
        parts.length < 2
          ? `${path}: put the file in a folder of common/ that names its job, such as common/env/.`
          : `${path}: ${parts[0]} is a domain. Move the file into the ${parts[0]} folder of its layer.`,
      );

    expect(misplaced).toEqual([]);
  });

  it('lists only domains that a sorted layer has a folder for', () => {
    const usedDomains = new Set<string>(
      [...paths]
        .map((path) => getLayerFolder(path))
        .filter(({ layer }) => SORTED_LAYERS.has(layer))
        .map(({ folder }) => folder),
    );
    const unused = [...DOMAIN_FOLDERS]
      .filter((domain) => !usedDomains.has(domain))
      .map((domain) => `${domain}: no layer has a folder for it. Remove it from DOMAIN_FOLDERS.`);

    expect(unused).toEqual([]);
  });

  it('keeps a domain file with one owner in that owner', () => {
    const misplaced = [...paths]
      .filter((path) => isDomainFile(path))
      .flatMap((path) => {
        const owner = getOwner(path);

        return owner === null ? [] : [`${path}: only ${owner} uses it. Move it into ${owner}.`];
      });

    expect(misplaced).toEqual([]);
  });

  it('moves a file out of its owner once another owner uses it', () => {
    // Components, barrels and props types are a folder's public surface. Every other file there belongs to the owner.
    const shared = [...paths]
      // A file is never a namespace itself, so the check asks about the folder it belongs to
      .filter((path) => isFeature(getUnit(path)) || path.startsWith('/src/pages/'))
      .filter((path) => !/(?:\.vue|\/index\.ts|Props\.ts)$/.test(path))
      .filter((path) => !PUBLIC_FEATURE_FILES.has(path))
      .flatMap((path) => {
        const owner = getUnit(path);
        const uses = usesByFile.get(path) ?? [];
        const otherOwners = [...new Set<string>(uses.map(({ from }) => getUnit(from)))].filter(
          (user) =>
            !isOnlyMountedBy(
              owner,
              user,
              uses.filter(({ from }) => getUnit(from) === user),
            ),
        );

        return otherOwners.length === 0
          ? []
          : [`${path}: ${otherOwners.join(', ')} use it too. Move it to its global layer.`];
      });

    expect(shared).toEqual([]);
  });
});
