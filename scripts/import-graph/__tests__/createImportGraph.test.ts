import { describe, expect, it } from 'vitest';

import { createImportGraph } from '../createImportGraph';

/** A small app: a feature with a barrel and a part, a page, and a helper. */
const app = {
  '/src/components/show/show-card/index.ts': "export { default as ShowCard } from './ShowCard.vue';",
  '/src/components/show/show-card/ShowCard.vue': '<script setup lang="ts">import { a } from \'./parts/a\';</script>',
  '/src/components/show/show-card/parts/a.ts': 'export const a = 1;',
  '/src/pages/admin/shows/ShowsView.vue': [
    "import { ShowCard, type ShowCardProps } from '@/components/show/show-card';",
    "import type { Show } from '@/utils/show/show';",
    "import vue from 'vue';",
    "const page = () => import('../../guest/auth/AuthView.vue');",
  ].join('\n'),
  '/src/pages/guest/auth/AuthView.vue': '',
  '/src/utils/show/show.ts': 'export interface Show {}',
};

const graph = createImportGraph({
  app,
  tests: { '/src/utils/show/__tests__/show.test.ts': "import type { Show } from '../show';" },
});

describe('createImportGraph', () => {
  it('finds the unit of a module', () => {
    expect(graph.getUnit('/src/components/show/show-card/parts/a.ts')).toBe('/src/components/show/show-card');
    expect(graph.getUnit('/src/pages/admin/shows/ShowsView.vue')).toBe('/src/pages/admin/shows');
    expect(graph.getUnit('/src/utils/show/show.ts')).toBe('/src/utils/show/show.ts');
  });

  it('tells namespaces and features apart', () => {
    expect(graph.isNamespace('/src/components/show/show-card')).toBe(true);
    expect(graph.isFeature('/src/components/show/show-card')).toBe(true);
    expect(graph.isFeature('/src/components/common/base-dialog')).toBe(false);
    expect(graph.isFeature('/src/components/app/top-navigation')).toBe(false);
    expect(graph.isNamespace('/src/utils/show/show.ts')).toBe(false);
  });

  it('resolves aliases, relative paths, extensions and barrels', () => {
    const page = '/src/pages/admin/shows/ShowsView.vue';

    expect(graph.resolveImport(page, '@/components/show/show-card')).toBe('/src/components/show/show-card/index.ts');
    expect(graph.resolveImport(page, '../../guest/auth/AuthView.vue')).toBe('/src/pages/guest/auth/AuthView.vue');
    expect(graph.resolveImport(page, '@/utils/show/show')).toBe('/src/utils/show/show.ts');
    expect(graph.resolveImport(page, 'vue')).toBeNull();
  });

  it('reads the names and kind of each import', () => {
    const pageImports = graph.appImports.filter(({ from }) => from === '/src/pages/admin/shows/ShowsView.vue');

    expect(pageImports).toEqual([
      {
        from: '/src/pages/admin/shows/ShowsView.vue',
        target: '/src/components/show/show-card/index.ts',
        names: ['ShowCard', 'ShowCardProps'],
        isTypeOnly: false,
      },
      {
        from: '/src/pages/admin/shows/ShowsView.vue',
        target: '/src/utils/show/show.ts',
        names: ['Show'],
        isTypeOnly: true,
      },
      {
        from: '/src/pages/admin/shows/ShowsView.vue',
        target: '/src/pages/guest/auth/AuthView.vue',
        names: ['*'],
        isTypeOnly: false,
      },
    ]);
  });

  it('keeps the imports of tests apart from the app', () => {
    expect(graph.testImports.map(({ target }) => target)).toEqual(['/src/utils/show/show.ts']);
  });
});
