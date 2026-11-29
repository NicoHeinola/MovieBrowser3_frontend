import type { StorageSlice } from './StorageSlice';

/** One entry of the disk legend under the storage chart. */
export interface StorageLegendItem {
  kind: StorageSlice['kind'];
  /** The translated name of the slice. */
  label: string;
  /** The color of the slice's arc, so the entry and the arc read as one. */
  color: string;
  /** The formatted size, such as `12.4 GB`. */
  size: string;
}
