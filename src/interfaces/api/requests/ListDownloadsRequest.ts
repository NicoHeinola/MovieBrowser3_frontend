export interface ListDownloadsRequest {
  filter?: {
    /** Only these downloads; ids that don't exist are left out. */
    id?: number[];
  };
  /** `files` adds each download's files, which costs the backend one qBittorrent request per download. */
  include?: 'files';
}
