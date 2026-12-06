/** A count column of the torrent table, such as seeders. Its header is an icon with a hint. */
export interface TorrentCountColumn<T> {
  /** The row's number to show. */
  key: keyof T & string;
  icon: string;
  /** The i18n key of the column's name, which the icon's hint shows. */
  titleKey: string;
  /** The backend sort field, such as `seeders`, or null when the site can't sort by it. */
  sortField: string | null;
}
