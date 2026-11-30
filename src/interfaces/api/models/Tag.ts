/** A name the user puts on things, such as "Tools" on a website, "Trailer" on a link or the category "Action" on a show. */
export interface Tag {
  id: number;
  name: string;
  /** An optional mdi icon name. */
  icon: string | null;
  /** How many things have the tag, present on tag listings. */
  taggables_count?: number;
}
