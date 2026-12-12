/**
 * The Torrents page's query param of a page that a new show is filled in from, such as
 * `?new_show=https://anilist.co/anime/16498`. The discover drawer's "Find torrents" button sets it; the page then puts
 * torrents into a new show from that page, without asking which show.
 */
export const TORRENTS_NEW_SHOW_PARAM = 'new_show';
