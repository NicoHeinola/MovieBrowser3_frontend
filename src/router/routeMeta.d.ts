import type { PageTab } from '@/interfaces/common/navigation/PageTab';

import 'vue-router';

declare module 'vue-router' {
  /** What the guard, the navigation and the pages read from a route record. */
  interface RouteMeta {
    /** Only logged-in users can open the route. */
    requiresAuth?: boolean;
    /** Only admins can open the route. */
    requiresAdmin?: boolean;
    /** Only guests can open the route. Logged-in users go home. */
    guestOnly?: boolean;
    /** The route is a full-screen flow without the top navigation. */
    hideNavigation?: boolean;
    /** The navigation link that stays highlighted on a sub-page, such as `admin-shows` in the show editor. */
    activeNavRouteName?: string;
    /** The page's tabs, the default first. The path takes the others as its optional `:tab` param. */
    tabs?: PageTab[];
  }
}
