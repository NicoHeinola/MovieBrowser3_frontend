import type { DiscoverShow } from '@/interfaces/discover/DiscoverShow';

import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createVuetify } from 'vuetify';

import { showTitleService } from '@/services/show/showTitleService';
import DiscoverDrawerActions from '../DiscoverDrawerActions.vue';

const push = vi.fn();
const showDialog = vi.fn();

vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }));
// The real module stays for the app's i18n plugin; only the composable is stubbed
vi.mock('vue-i18n', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useI18n: () => ({ t: (key: string) => key }),
}));
vi.mock('@tanstack/vue-query', () => ({ useQueryClient: () => ({ invalidateQueries: vi.fn() }) }));
vi.mock('@/composables/common/dialog/useDialog', () => ({ useDialog: () => ({ showDialog }) }));
vi.mock('@/composables/common/snackbar/useCommonSnackbar', () => ({
  useCommonSnackbar: () => ({ showAPIErrorSnackbar: vi.fn() }),
}));
vi.mock('@/services/show/showTitleService', () => ({ showTitleService: { create: vi.fn() } }));

describe('DiscoverDrawerActions', () => {
  beforeEach(() => vi.resetAllMocks());

  it("searches torrents for the title's own name, not the name of the show it was added to", async () => {
    showDialog.mockResolvedValue(7);
    const show = { name: 'Attack on Titan Final Season', showId: null, torrentSite: 'nyaa' } as unknown as DiscoverShow;
    const wrapper = mount(DiscoverDrawerActions, { props: { show }, global: { plugins: [createVuetify()] } });

    const button = wrapper.findAll('button').find((item) => item.text() === 'discover.actions.addToExistingShow');
    await button!.trigger('click');
    await flushPromises();

    expect(showTitleService.create).toHaveBeenCalledWith(7, { title: show.name, is_primary: false });
    expect(push.mock.calls).toEqual([[{ name: 'admin-torrents', query: { show: '7', q: show.name, site: 'nyaa' } }]]);
  });
});
