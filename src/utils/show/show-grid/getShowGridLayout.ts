import { SHOW_GRID_CARD_SIZE } from './showGridCardSize';
import { SHOW_GRID_GAP } from './showGridGap';

/** Fewest rows on a page. A single row is too little to browse, so short windows scroll instead. */
const MIN_ROWS = 2;

/** How a show grid fills a screen. */
export interface ShowGridLayout {
  /** Shows per page, always whole rows. */
  pageSize: number;
  /** Exact width of the grid, in pixels. */
  width: number;
}

/**
 * Fits the show grid to the space it has: as many columns and whole rows as fit, so a full page fills the screen
 * without scrolling and its last row is never left half empty.
 *
 * @param availableWidth - Width the grid can use, in pixels.
 * @param availableHeight - Height the grid can use, in pixels.
 * @returns The page size and grid width for that space.
 */
export const getShowGridLayout = (availableWidth: number, availableHeight: number): ShowGridLayout => {
  // N columns or rows need N cards and N - 1 gaps, so adding one gap makes each of them cost the same.
  const columnWidth = SHOW_GRID_CARD_SIZE.width + SHOW_GRID_GAP;
  const columns = Math.max(1, Math.floor((availableWidth + SHOW_GRID_GAP) / columnWidth));
  const rows = Math.max(
    MIN_ROWS,
    Math.floor((availableHeight + SHOW_GRID_GAP) / (SHOW_GRID_CARD_SIZE.height + SHOW_GRID_GAP)),
  );

  return {
    pageSize: columns * rows,
    width: columns * columnWidth - SHOW_GRID_GAP,
  };
};
