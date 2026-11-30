export interface UpdateShowSectionRequest {
  /** The id of the show tag (category) whose shows the section lists. */
  tag_id?: number;
  description?: string | null;
  sort_order?: number;
}
