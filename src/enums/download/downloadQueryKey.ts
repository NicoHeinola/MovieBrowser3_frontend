export enum DownloadQueryKey {
  /** The downloads the show editor follows, whose files can be picked for episodes. */
  ShowEditorDownloads = 'showEditorDownloads',
  /** Every download, in the Downloads tab of the Torrents page. */
  AdminDownloads = 'adminDownloads',
  /** Every download, counted for the badge of the Downloads tab and the navigation's Torrents link. */
  ActiveDownloadCount = 'activeDownloadCount',
}
