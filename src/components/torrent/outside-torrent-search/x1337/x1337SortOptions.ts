import type { SortOption } from '@/interfaces/common/search/SortOption';

/** 1337x's sorts for the sort menu, most seeders first at the top, as its fields with a leading `-` for descending. */
export const x1337SortOptions: SortOption[] = [
  { value: '-seeders', titleKey: 'torrents.sort.mostSeeders', icon: 'mdi-arrow-up-bold' },
  { value: '-time', titleKey: 'sort.newest', icon: 'mdi-sort-calendar-descending' },
  { value: '-size', titleKey: 'torrents.sort.largest', icon: 'mdi-sort-numeric-descending' },
  { value: 'size', titleKey: 'torrents.sort.smallest', icon: 'mdi-sort-numeric-ascending' },
  { value: 'time', titleKey: 'sort.oldest', icon: 'mdi-sort-calendar-ascending' },
];
