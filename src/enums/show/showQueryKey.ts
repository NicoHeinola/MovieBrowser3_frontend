export enum ShowQueryKey {
  HomeShows = 'homeShows',
  HomeBannerLatestShows = 'homeBannerLatestShows',
  ContinueWatchingShows = 'continueWatchingShows',
  SearchShows = 'searchShows',
  AdminShows = 'adminShows',
  AdminDashboardShows = 'adminDashboardShows',
  AdminDashboardStorageShows = 'adminDashboardStorageShows',
  ShowAutocomplete = 'showAutocomplete',
  NavigationSearchShows = 'navigationSearchShows',
  DownloadTargetShows = 'downloadTargetShows',
  /** The shows a discover title can go into. */
  DiscoverTargetShows = 'discoverTargetShows',
  SurpriseShows = 'surpriseShows',
  SelectedShow = 'selectedShow',
  AdminShowEditor = 'adminShowEditor',
  /** The show the Torrents page adds torrents to, for its banner. */
  TorrentsTargetShow = 'torrentsTargetShow',
  TorrentsNewShowTemplate = 'torrentsNewShowTemplate',
  /**
   * The Home sections on the admin Home page. A section shows its category, so it is a show key: a change to a category
   * reloads it with the other show lists.
   */
  AdminShowSections = 'adminShowSections',
}
