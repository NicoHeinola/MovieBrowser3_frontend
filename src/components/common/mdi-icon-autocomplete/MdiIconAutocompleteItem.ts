/** One icon in the icon autocomplete's list. */
export interface MdiIconAutocompleteItem {
  /** The icon name, such as `mdi-web`. */
  title: string;
  /** The icon name, saved when the icon is picked. */
  value: string;
  /** The list item's props: the icon itself in front of its name. */
  props: {
    prependIcon: string;
    title: string;
  };
}
