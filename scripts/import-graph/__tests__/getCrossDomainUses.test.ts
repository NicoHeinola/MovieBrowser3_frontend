import { describe, expect, it } from 'vitest';

import { createImportGraph } from '../createImportGraph';
import { getCrossDomainUses } from '../getCrossDomainUses';

describe('getCrossDomainUses', () => {
  it('lists the features of other domains that each feature uses, sorted', () => {
    const graph = createImportGraph({
      app: {
        '/src/components/show/show-editor/ShowEditor.vue': [
          "import { TagAutocomplete } from '@/components/tag/tag-autocomplete/TagAutocomplete.vue';",
          "import { DownloadCard } from '@/components/download/download-card/DownloadCard.vue';",
          // The same domain, `common` and `app` don't count.
          "import { ShowCard } from '@/components/show/show-card/ShowCard.vue';",
          "import { BaseDialog } from '@/components/common/base-dialog/BaseDialog.vue';",
          "import { useDialog } from '@/components/app/dialog-provider/DialogProvider.vue';",
        ].join('\n'),
        '/src/components/show/show-editor/parts/Links.vue':
          "import { TagAutocomplete } from '@/components/tag/tag-autocomplete/TagAutocomplete.vue';",
        '/src/components/show/show-card/ShowCard.vue': '',
        '/src/components/tag/tag-autocomplete/TagAutocomplete.vue': '',
        '/src/components/download/download-card/DownloadCard.vue': '',
        '/src/components/common/base-dialog/BaseDialog.vue':
          "import { useDialog } from '@/components/app/dialog-provider/DialogProvider.vue';",
        '/src/components/app/dialog-provider/DialogProvider.vue':
          "import { ShowCard } from '@/components/show/show-card/ShowCard.vue';",
        // A page is no domain.
        '/src/pages/admin/tags/TagsView.vue': "import { ShowCard } from '@/components/show/show-card/ShowCard.vue';",
      },
      tests: {},
    });

    expect(getCrossDomainUses(graph)).toEqual({
      'show/show-editor': ['download/download-card', 'tag/tag-autocomplete'],
    });
  });
});
