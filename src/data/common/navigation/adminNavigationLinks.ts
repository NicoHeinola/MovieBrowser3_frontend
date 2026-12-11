import type { AdminNavigationLink } from '@/interfaces/common/navigation/AdminNavigationLink';

/**
 * The admin area's navigation, one link per subject, in the order the bar shows them. The navigation search finds
 * these pages and their tabs by name too.
 */
export const ADMIN_NAVIGATION_LINKS: AdminNavigationLink[] = [
  { labelKey: 'nav.dashboard', routeName: 'admin-dashboard', icon: 'mdi-view-dashboard' },
  { labelKey: 'nav.shows', routeName: 'admin-shows', icon: 'mdi-movie-edit' },
  { labelKey: 'nav.discover', routeName: 'admin-discover', icon: 'mdi-compass-outline' },
  { labelKey: 'nav.torrents', routeName: 'admin-torrents', icon: 'mdi-magnet' },
  { labelKey: 'nav.homePage', routeName: 'admin-home-page', icon: 'mdi-home-edit' },
  { labelKey: 'nav.websites', routeName: 'admin-websites', icon: 'mdi-web' },
  { labelKey: 'nav.settings', routeName: 'admin-settings', icon: 'mdi-cog' },
];
