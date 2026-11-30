/** A tag's type never changes, so only its name and its icon can. */
export interface UpdateTagRequest {
  name?: string;
  icon?: string | null;
}
