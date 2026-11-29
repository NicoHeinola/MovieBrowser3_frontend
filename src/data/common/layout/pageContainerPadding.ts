/** The padding of `PageContainer` on every side, as a Vuetify spacing step. */
const PADDING_STEP = 12;

/**
 * The padding of `PageContainer` on every side. Screens that size themselves to the page use it, so they can't drift.
 */
export const PAGE_CONTAINER_PADDING = {
  /** As a Vuetify spacing step, for the `pa-*` class. It stays a class, so a page can override one side (`pt-0`). */
  step: PADDING_STEP,
  /** In pixels. Each Vuetify spacing step is 4 pixels. */
  pixels: PADDING_STEP * 4,
} as const;
