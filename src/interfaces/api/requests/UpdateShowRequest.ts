export interface UpdateShowRequest {
  banner_url?: string;
  card_image_url?: string;
  preview_url?: string | null;
  description?: string;
  /** The ids of the show's tags (categories), which replace its tags. */
  tag_ids?: number[];
}
