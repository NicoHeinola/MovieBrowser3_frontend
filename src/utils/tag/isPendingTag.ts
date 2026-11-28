import type { Tag } from '@/interfaces/api/models/Tag';

/**
 * Checks whether a tag is only pending in a form, see `createPendingTag`.
 * @param tag - The tag.
 * @returns True for tags not saved yet.
 */
export const isPendingTag = (tag: Pick<Tag, 'id'>): boolean => tag.id < 0;
