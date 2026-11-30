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
  SurpriseShows = 'surpriseShows',
  SelectedShow = 'selectedShow',
  AdminShowEditor = 'adminShowEditor',
  /**
   * The Home sections on the Categories page. A section shows its category, so it is a show key: a change to a category
   * reloads it with the other show lists.
   */
  AdminShowSections = 'adminShowSections',
}
