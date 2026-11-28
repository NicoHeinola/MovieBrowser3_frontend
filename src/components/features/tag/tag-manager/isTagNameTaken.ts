import type { Tag } from '@/interfaces/api/models/Tag';

/**
 * Checks whether another tag already has a name. Like the backend's unique tag names, it ignores case and surrounding
 * spaces.
 * @param name - The name to check.
 * @param tags - Every tag of the same type.
 * @param exceptTagId - The tag being renamed, which may keep its own name.
 * @returns Whether another tag has the name.
 */
export const isTagNameTaken = (name: string, tags: Tag[], exceptTagId?: number): boolean => {
  const key = name.trim().toLowerCase();

  return tags.some((tag) => tag.id !== exceptTagId && tag.name.trim().toLowerCase() === key);
};
