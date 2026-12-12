import { MEDIA_GRID_CARD_SIZE } from './mediaGridCardSize';
import { MEDIA_GRID_GAP } from './mediaGridGap';

/** Fewest rows on a page. A single row is too little to browse, so short windows scroll instead. */
const MIN_ROWS = 2;

/** How a media grid fills a screen. */
export interface MediaGridLayout {
  /** Cards per page, always whole rows. */
  pageSize: number;
  /** Exact width of the grid, in pixels. */
  width: number;
}

/**
 * Fits a media grid to the space it has: as many columns and whole rows as fit, so a full page fills the screen
 * without scrolling and its last row is never left half empty.
 *
 * @param availableWidth - Width the grid can use, in pixels.
 * @param availableHeight - Height the grid can use, in pixels.
 * @returns The page size and grid width for that space.
 */
export const getMediaGridLayout = (availableWidth: number, availableHeight: number): MediaGridLayout => {
  // N columns or rows need N cards and N - 1 gaps, so adding one gap makes each of them cost the same.
  const columnWidth = MEDIA_GRID_CARD_SIZE.width + MEDIA_GRID_GAP;
  const columns = Math.max(1, Math.floor((availableWidth + MEDIA_GRID_GAP) / columnWidth));
  const rows = Math.max(
    MIN_ROWS,
    Math.floor((availableHeight + MEDIA_GRID_GAP) / (MEDIA_GRID_CARD_SIZE.height + MEDIA_GRID_GAP)),
  );

  return {
    pageSize: columns * rows,
    width: columns * columnWidth - MEDIA_GRID_GAP,
  };
};
