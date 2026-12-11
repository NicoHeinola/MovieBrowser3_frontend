/**
 * AniList's anime genres, as AniList and the backend's `filter[genres]` name them. AniList's adult genre is left out:
 * the discover page never lists adult anime.
 */
export enum AniListGenre {
  Action = 'Action',
  Adventure = 'Adventure',
  Comedy = 'Comedy',
  Drama = 'Drama',
  Ecchi = 'Ecchi',
  Fantasy = 'Fantasy',
  Horror = 'Horror',
  MahouShoujo = 'Mahou Shoujo',
  Mecha = 'Mecha',
  Music = 'Music',
  Mystery = 'Mystery',
  Psychological = 'Psychological',
  Romance = 'Romance',
  SciFi = 'Sci-Fi',
  SliceOfLife = 'Slice of Life',
  Sports = 'Sports',
  Supernatural = 'Supernatural',
  Thriller = 'Thriller',
}
