/** One chip of a chips or choice filter. */
export interface SearchFilterOption {
  /** The value sent to the backend. */
  value: string;
  /** The translated chip text. */
  text: string;
  /** The chip's icon. */
  icon?: string;
  /** The chip's color. */
  color?: string;
}
