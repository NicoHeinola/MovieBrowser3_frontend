/** How a check that the admin asked for ended. */
export enum UpdateCheckResult {
  Available = 'available',
  UpToDate = 'upToDate',
  /** GitHub did not answer for a repo, and the other one has nothing newer. */
  Failed = 'failed',
}
