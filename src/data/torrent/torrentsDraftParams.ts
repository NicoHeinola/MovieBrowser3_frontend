/**
 * The Torrents page's query params of a new show that is open in the show editor, unsaved. The editor's "Find torrents"
 * button sets them. The page then gives its torrents to that editor, without asking which show.
 */
export const TORRENTS_DRAFT_PARAMS = {
  /** The key that the editor tab answers to. */
  key: 'draft',
  /** The draft's title, for the banner and the buttons. */
  title: 'draft_title',
  /** The draft's card image, for the banner. */
  image: 'draft_image',
  /** The page the draft was filled in from, to start it again when its tab is gone. */
  template: 'draft_template',
} as const;
