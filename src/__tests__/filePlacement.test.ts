import { describe, expect, it } from 'vitest';

/** The source of every module, keyed by its `/src/...` path. Tests don't count as users. */
const sources = import.meta.glob<string>(['/src/**/*.ts', '/src/**/*.vue', '!**/__tests__/**', '!**/*.d.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** The source of every test. Tests may reach into other namespaces, but never through their own barrel. */
const testSources = import.meta.glob<string>(['/src/**/__tests__/**/*.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

const paths = new Set<string>(Object.keys(sources));

/** Common namespaces that every page reaches through something else, or that a rule tells every list to use. */
const APP_WIDE_COMMON_NAMESPACES = new Set<string>([
  // Every page opens it through `useConfirmDialog`.
  '/src/components/common/confirm-dialog',
  // `vue.md` tells every table and long list to put its hover hints in one shared tooltip.
  '/src/components/common/shared-tooltip',
]);

/** Composables that any component could use, even when only one does today. */
const SHARED_COMPOSABLES = new Set<string>([
  '/src/composables/pointer/useDragScroll.ts',
  '/src/composables/pointer/useLongPress.ts',
  '/src/composables/scroll/useScrollSpy.ts',
]);

/** Folders that hold component namespaces, either straight or in domain folders (`features/show/show-card`). */
const COMPONENT_GROUPS = ['/src/components/common/', '/src/components/features/', '/src/components/layouts/'];

/** Every folder that holds a module itself, not only in subfolders. */
const folders = new Set<string>([...paths].map((path) => path.slice(0, path.lastIndexOf('/'))));

/**
 * Names the folder of a path.
 * @param path - A `/src/...` path.
 * @returns The path without its last part.
 */
const getFolder = (path: string): string => path.slice(0, path.lastIndexOf('/'));

/**
 * Finds the unit a module belongs to: its component namespace or page folder, or the module itself.
 * @param path - The module's `/src/...` path.
 * @returns The namespace folder, the page folder, or the path.
 */
const getUnit = (path: string): string => {
  const group = COMPONENT_GROUPS.find((prefix) => path.startsWith(prefix));

  // A namespace is the first folder below the group that holds modules itself. Domain folders hold only folders.
  if (group !== undefined) {
    const parts = path.slice(group.length).split('/');

    for (let depth = 1; depth < parts.length; depth++) {
      const folder = group + parts.slice(0, depth).join('/');

      if (folders.has(folder)) {
        return folder;
      }
    }
  }

  // Pages live at `/src/pages/<access>/<name>/`.
  if (path.startsWith('/src/pages/')) {
    return path.split('/').slice(0, 5).join('/');
  }

  return path;
};

/**
 * Finds the module an import points at.
 * @param from - The importing module's path.
 * @param specifier - The import's specifier.
 * @returns The module's path, or `null` for packages and files outside `src`.
 */
const resolveImport = (from: string, specifier: string): string | null => {
  let base: string;

  if (specifier.startsWith('@/')) {
    base = `/src/${specifier.slice(2)}`;
  } else if (specifier.startsWith('.')) {
    // Walk `.` and `..` parts from the importing module's folder.
    const parts = getFolder(from).split('/');

    for (const part of specifier.split('/')) {
      if (part === '..') {
        parts.pop();
      } else if (part !== '.') {
        parts.push(part);
      }
    }

    base = parts.join('/');
  } else {
    return null;
  }

  return [base, `${base}.ts`, `${base}.vue`, `${base}/index.ts`].find((candidate) => paths.has(candidate)) ?? null;
};

/** One import of a module in `src`. */
interface Import {
  /** The importing module. */
  from: string;
  /** The imported module. */
  target: string;
  /** The imported names: `default` for a default import, `*` for a namespace or lazy import. */
  names: string[];
}

/**
 * Reads the names an import clause takes, such as `{ a, type B as C }` or `D`.
 * @param clause - The text between `import` and `from`.
 * @returns The imported names, as the target exports them.
 */
const getImportedNames = (clause: string): string[] => {
  const braces = /\{([^}]*)\}/.exec(clause);
  const names =
    braces?.[1]
      ?.split(',')
      .map((part) => part.trim().replace(/^type\s+/, ''))
      .filter((part) => part !== '')
      .map((part) => part.split(/\s+as\s+/, 1)[0] ?? part) ?? [];

  // `* as x` takes every export. A name in front of the braces or alone is the default export.
  if (clause.includes('*')) {
    names.push('*');
  } else if (/^\s*(?:type\s+)?[\w$]+\s*(?:,|$)/.test(clause)) {
    names.push('default');
  }

  return names;
};

/**
 * Finds every import of a module in `src`: `import … from`, `export … from` and lazy `import('…')`.
 * @param from - The importing module's path.
 * @param source - Its source.
 * @returns The imports.
 */
const getImports = (from: string, source: string): Import[] =>
  [...source.matchAll(/\b(?:import|export)\s([^;]*?)\bfrom\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g)]
    .map((match) => ({
      from,
      target: resolveImport(from, match[2] ?? match[3] ?? ''),
      // A lazy import has no clause and takes the whole module.
      names: match[3] === undefined ? getImportedNames(match[1] ?? '') : ['*'],
    }))
    .filter((found): found is Import => found.target !== null);

/** Every import that the app makes. */
const appImports = Object.entries(sources).flatMap(([path, source]) => getImports(path, source));

/** Every import that a test makes. */
const testImports = Object.entries(testSources).flatMap(([path, source]) => getImports(path, source));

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
 * Tells whether a unit is a component namespace.
 * @param unit - A unit from `getUnit`.
 * @returns Whether it is a namespace below `common`, `features` or `layouts`.
 */
const isNamespace = (unit: string): boolean => COMPONENT_GROUPS.some((group) => unit.startsWith(group));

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
 * Lists the namespaces of a component group.
 * @param group - The group folder, such as `/src/components/common/`.
 * @returns The namespace folders, sorted.
 */
const getNamespaces = (group: string): string[] =>
  [...new Set<string>([...paths].filter((path) => path.startsWith(group)).map((path) => getUnit(path)))].toSorted();

/**
 * Names where a single-use part should go: its user's folder.
 * @param part - The part's namespace or path.
 * @param user - The one unit that uses it.
 * @returns The message for the failure list.
 */
const describeMove = (part: string, user: string): string => {
  const userFolder = paths.has(user) ? getFolder(user) : user;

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
  it('finds component namespaces only straight below a group or a domain folder', () => {
    // Domain folders hold only folders, so every module sits straight in its namespace. A module in a domain folder
    // would turn the domain folder into one namespace, and the other checks would miss imports inside it.
    const nested = [...paths]
      .filter((path) => COMPONENT_GROUPS.some((group) => path.startsWith(group)))
      .filter((path) => path.slice(getUnit(path).length + 1).includes('/'));

    expect(nested).toEqual([]);
  });

  it('keeps common namespaces that fewer than two others use next to their user', () => {
    const misplaced = getNamespaces('/src/components/common/')
      .filter((namespace) => !APP_WIDE_COMMON_NAMESPACES.has(namespace))
      .map((namespace) => ({ namespace, users: getNamespaceUsers(namespace) }))
      .filter(({ users }) => users.length < 2)
      .map(({ namespace, users }) => describeNamespace(namespace, users));

    expect(misplaced).toEqual([]);
  });

  it('keeps feature namespaces that only one other feature uses next to it', () => {
    // Pages, layouts, App.vue, common components and composables put features together, so a feature they use stays.
    const misplaced = getNamespaces('/src/components/features/')
      .map((namespace) => ({ namespace, users: getNamespaceUsers(namespace) }))
      .filter(
        ({ users }) => users.length === 0 || (users.length === 1 && users[0]?.startsWith('/src/components/features/')),
      )
      .map(({ namespace, users }) => describeNamespace(namespace, users));

    expect(misplaced).toEqual([]);
  });

  it('keeps interfaces that only one module uses next to it', () => {
    // Interfaces that other interfaces or static data use stay: data types live in src/interfaces.
    const misplaced = [...paths]
      .filter((path) => path.startsWith('/src/interfaces/') && !path.startsWith('/src/interfaces/api/'))
      .map((path) => ({ path, users: [...(usersByPath.get(path) ?? [])] }))
      .filter(
        ({ users }) =>
          users.length === 1 && !users[0]?.startsWith('/src/interfaces/') && !users[0]?.startsWith('/src/data/'),
      )
      .map(({ path, users }) => describeMove(path, users[0] ?? ''));

    expect(misplaced).toEqual([]);
  });

  it('keeps composables that only one component or page uses next to it', () => {
    const misplaced = [...paths]
      .filter((path) => path.startsWith('/src/composables/') && !SHARED_COMPOSABLES.has(path))
      // `use<X>Options` composables feed the filter definitions in src/data.
      .filter((path) => !/\/use\w+Options\.ts$/.test(path))
      .map((path) => ({ path, users: [...(usersByPath.get(path) ?? [])] }))
      // App.vue's composables stay, because nothing sits straight in src/. Another composable of the same folder
      // makes it a support file of that folder.
      .filter(
        ({ path, users }) =>
          users.length === 1 && users[0] !== '/src/App.vue' && getFolder(users[0] ?? '') !== getFolder(path),
      )
      .map(({ path, users }) => describeMove(path, users[0] ?? ''));

    expect(misplaced).toEqual([]);
  });
});
