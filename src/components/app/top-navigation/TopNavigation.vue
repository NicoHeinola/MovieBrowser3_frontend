<script lang="ts" setup>
import type { NavigationLinkItem } from './navigationLinkItem';

import { computed, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';

import { ChangelogVersionLink } from '@/components/changelog/changelog-version-link';
import { LanguageMenu } from '@/components/locale/language-menu';
import { PickAnotherButton, useSurpriseShow } from '@/components/show/pick-another-button';
import { ShowSearchMenu } from '@/components/show/show-search-menu';
import { SurpriseButton } from '@/components/show/surprise-button';
import { UpdateNotice } from '@/components/version/update-notice';
import { useConfirmDialog } from '@/composables/common/dialog/useConfirmDialog';
import { useActiveDownloadCount } from '@/composables/download/useActiveDownloadCount';
import { TOP_NAVIGATION_HEIGHT } from '@/data/common/layout/topNavigationHeight';
import { ADMIN_NAVIGATION_LINKS } from '@/data/common/navigation/adminNavigationLinks';
import { NavigationArea } from '@/enums/common/navigation/NavigationArea';
import { useAuthStore } from '@/stores/auth/useAuthStore';
import { useShowDrawerStore } from '@/stores/show/useShowDrawerStore';
import NavLinks from './NavLinks.vue';
import { useChangelogNotice } from './useChangelogNotice';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const showDrawerStore = useShowDrawerStore();
const { confirm } = useConfirmDialog();
const { showUnseenChanges } = useChangelogNotice();
const { t } = useI18n();

const { isPicking, pickShow } = useSurpriseShow((show) => {
  showDrawerStore.open(show.id, { action: PickAnotherButton });
});

const authenticatedLinks = computed<NavigationLinkItem[]>(() => [
  { label: t('nav.home'), routeName: 'authenticated-home', icon: 'mdi-home' },
  { label: t('nav.search'), routeName: 'authenticated-search', icon: 'mdi-magnify' },
]);

const isInAdminArea = computed<boolean>(() => String(route.name ?? '').startsWith('admin-'));
/** The area the search runs in: it finds admin pages and opens the show editor only in the admin area. */
const area = computed<NavigationArea>(() => (isInAdminArea.value ? NavigationArea.Admin : NavigationArea.User));
/** Read only in the admin area, where the Torrents link shows it. */
const activeDownloadCount = useActiveDownloadCount(isInAdminArea);

const adminLinks = computed<NavigationLinkItem[]>(() =>
  ADMIN_NAVIGATION_LINKS.map((link) => ({
    label: t(link.labelKey),
    routeName: link.routeName,
    icon: link.icon,
    // The active downloads show on the Torrents link's Downloads tab
    tabBadges: link.routeName === 'admin-torrents' ? { downloads: activeDownloadCount.value } : undefined,
  })),
);

const logout = async (): Promise<void> => {
  const isConfirmed = await confirm({
    message: t('nav.logoutConfirm'),
    confirmText: t('auth.logout'),
    confirmColor: 'error',
  });

  if (!isConfirmed) {
    return;
  }

  authStore.logout();
  await router.push({ name: 'guest-auth' });
};

onMounted(() => {
  // Unknown URLs show the navigation to guests too, and they shouldn't use up the popup before logging in.
  if (!authStore.isAuthenticated) {
    return;
  }

  // The navigation mounts once a logged-in page opens, so this runs on every visit and after each login.
  void showUnseenChanges();
});
</script>

<template>
  <v-app-bar :height="TOP_NAVIGATION_HEIGHT" class="navigation-fade" color="transparent" flat>
    <!-- The side columns share the leftover width equally, so the links stay centered in both areas. -->
    <div class="d-flex align-center ga-4 w-100 px-4">
      <div class="flex-1-1-0 d-flex align-center ga-2">
        <!-- Hidden on phones, where it would crowd the centered links. -->
        <div class="d-none d-sm-flex">
          <changelog-version-link />
        </div>
        <update-notice v-if="authStore.isAdmin" />
      </div>

      <v-list class="d-flex flex-row ga-6 bg-transparent position-relative">
        <nav-links :links="adminLinks" v-if="isInAdminArea" />
        <nav-links :links="authenticatedLinks" v-else />
      </v-list>

      <div class="flex-1-1-0 d-flex align-center justify-end ga-2">
        <div class="d-none d-md-block" style="width: 280px">
          <show-search-menu :area="area" />
        </div>
        <surprise-button :loading="isPicking" @click="pickShow" v-if="!isInAdminArea" />
        <v-btn
          :to="{ name: isInAdminArea ? 'authenticated-home' : 'admin-dashboard' }"
          color="default"
          icon
          v-tooltip:bottom="t('nav.toggleAdmin')"
          v-if="authStore.isAdmin"
        >
          <v-icon :color="isInAdminArea ? 'link' : undefined" class="transition-color-220">mdi-key-variant</v-icon>
        </v-btn>
        <v-menu location="bottom end">
          <template #activator="{ props }">
            <v-btn
              v-bind="props"
              :aria-label="authStore.user?.username"
              color="default"
              icon
              v-tooltip:bottom="authStore.user?.username"
            >
              <v-icon :color="route.name === 'authenticated-profile' ? 'link' : undefined" class="transition-color-220">
                mdi-account
              </v-icon>
            </v-btn>
          </template>
          <v-list min-width="220">
            <v-list-subheader v-if="authStore.user">{{ authStore.user.username }}</v-list-subheader>
            <v-list-item :title="t('nav.profile')" :to="{ name: 'authenticated-profile' }" prepend-icon="mdi-cog" />
            <language-menu location="start" submenu>
              <template #activator="{ props: languageMenuProps }">
                <v-list-item v-bind="languageMenuProps" :title="t('locale.change')" prepend-icon="mdi-translate" />
              </template>
            </language-menu>
            <v-divider class="my-2" />
            <v-list-item :title="t('auth.logout')" base-color="error" prepend-icon="mdi-arrow-left" @click="logout" />
          </v-list>
        </v-menu>
      </div>
    </div>
  </v-app-bar>
</template>
