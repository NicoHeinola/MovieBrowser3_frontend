/**
 * The Anime tab's season choices that count from today, as the URL names them. A saved link to "next season" stays up to
 * date. The other choices name a season, as `aniListSeasonValue` writes it.
 */
export enum AniListSeasonFilter {
  /** Anime of every season. */
  Any = 'any',
  LastSeason = 'last',
  ThisSeason = 'this',
  NextSeason = 'next',
}
