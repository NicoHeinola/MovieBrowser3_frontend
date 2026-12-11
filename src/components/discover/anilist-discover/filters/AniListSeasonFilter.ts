/**
 * The choices of the Anime tab's season filter, as the URL names them. They count from today, so a saved link to
 * "next season" stays up to date.
 */
export enum AniListSeasonFilter {
  /** Anime of every season. */
  Any = 'any',
  ThisSeason = 'this',
  NextSeason = 'next',
}
