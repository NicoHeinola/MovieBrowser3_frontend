import type { StyleValue } from 'vue';

/**
 * The style that sizes a media grid to its exact width.
 * @param width - The grid's width, in pixels, from `getMediaGridLayout`.
 * @returns The grid's style.
 */
export const getMediaGridStyle = (width: number): StyleValue => ({
  width: `${width}px`,
  // Room for a scrollbar, which must not wrap the grid, while a window made smaller still wraps the cards.
  maxWidth: 'calc(100% + 32px)',
});
