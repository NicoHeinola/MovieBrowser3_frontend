import { describe, expect, it } from 'vitest';

import { TAG_TEXT_KEYS } from '@/data/tag/tagTextKeys';
import { TagType } from '@/enums/tag/TagType';
import enMessages from '@/plugins/i18n/en.json';

import { getTagTextKey } from '../getTagTextKey';

/**
 * Reads a message by its dotted key.
 * @param key - The i18n key.
 * @returns The message, or undefined when there is none.
 */
const getMessage = (key: string): unknown =>
  key.split('.').reduce<unknown>((messages, part) => (messages as Record<string, unknown>)?.[part], enMessages);

describe('getTagTextKey', () => {
  it('uses the category texts for show tags', () => {
    expect(getTagTextKey(TagType.Show, 'create')).toBe('category.create');
  });

  it('uses the tag texts for the other types', () => {
    expect(getTagTextKey(TagType.Website, 'create')).toBe('tag.create');
    expect(getTagTextKey(TagType.ShowEntryLink, 'create')).toBe('tag.create');
  });

  it('has a message for every text of every type', () => {
    for (const type of Object.values(TagType)) {
      for (const key of TAG_TEXT_KEYS) {
        expect(typeof getMessage(getTagTextKey(type, key)), `${type} ${key}`).toBe('string');
      }
    }
  });
});
