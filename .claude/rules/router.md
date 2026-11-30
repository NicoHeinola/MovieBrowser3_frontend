---
paths:
  - 'src/router/**/*.ts'
---

# Router Rules

- Route records stay declarative, with fixed paths (an optional `:tab(...)` param counts as fixed). Each one lazy-loads a leaf page: `component: () => import('@/pages/guest/auth/AuthView.vue')`.
- Pages live at `src/pages/<access>/<name>/<Name>View.vue`, where access is `guest`, `authenticated` or `admin`.
- Route names are `<access>-<name>`. Set `meta.requiresAuth`, `meta.requiresAdmin` or `meta.guestOnly` to match the access folder. Add other `meta` only when navigation, a guard or a page reads it. `src/router/routeMeta.d.ts` types every `meta` key, so a new one goes there too.
- A new admin route also needs an entry in `ADMIN_NAVIGATION_LINKS` (`src/data/common/navigation/adminNavigationLinks.ts`), which the navigation bar and its search read, unless it is a full-screen flow with `meta.hideNavigation` (such as `admin-setup`) that a page links to instead, or a sub-page of a listed one.
- A page with tabs lists them in `meta.tabs`, the default first, as `PageTab`s (`value`, `titleKey`, `icon`). Its path ends in `/:tab(a|b)?` with every value but the default, so each tab has one URL and an unknown tab matches no page: `/admin/settings/:tab(download-client|backups|users)?`. A router test checks that the param and the list agree. The navigation's hover menus and its search (`getQuickSearchPages`) list the same tabs, so a new tab shows there too. `getTabParam` (`src/utils/common/route`) gives a tab's param.
- A new part of an existing area is a tab of its page, not a new admin route: the navigation has one link per subject (Shows, Torrents, Home page, Websites, Settings).
- Link to a tab with its param: `{ name: 'admin-settings', params: { tab: 'users' } }`. `params: { tab: '' }` opens the default tab.
- A sub-page (such as `admin-show-edit` under `admin-shows`) sets `meta.activeNavRouteName` to its parent's route name, so the navigation keeps the parent highlighted.
- Admins are sent to `admin-setup` by the `beforeEach` guard until the backend reports setup as completed or they skip it for the session. Keep new guard checks above that redirect.
