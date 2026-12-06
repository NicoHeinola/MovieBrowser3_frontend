/** Every sort the Pirate Bay search accepts: each field ascending and with a leading `-` for descending. */
export const pirateBaySortValues: string[] = ['date', 'size', 'seeders', 'leechers'].flatMap((field) => [
  field,
  `-${field}`,
]);
