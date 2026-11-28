/** A name the user puts on things, such as "Tools" on a website or "Trailer" on a link. */
export interface Tag {
  id: number;
  name: string;
  /** How many things have the tag, present on tag listings. */
  taggables_count?: number;
}
