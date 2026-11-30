/**
 * The column of a list or form that reads top to bottom, such as a tags table or a settings form: at most 960px, about
 * half of a wide screen. A fixed width, not a share of the row, so it stays the same inside a side menu layout. Grids,
 * wide tables and side-by-side sections take the full width instead. Bind it with `<v-col v-bind="NARROW_COLUMN">` in
 * a `v-row justify="center"`.
 */
export const NARROW_COLUMN = { cols: 12, style: { maxWidth: '960px' } } as const;
