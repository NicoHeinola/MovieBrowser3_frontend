import { describe, expect, it } from 'vitest';

import { TagType } from '@/enums/tag/TagType';

import { getRules } from '../tagEditDialogRules';

describe('tagEditDialogRules', () => {
  const tags = [
    { id: 1, name: 'Docs', icon: null },
    { id: 2, name: 'Tools', icon: 'mdi-hammer' },
  ];
  const [required, maxLength, unique] = getRules(TagType.Website, tags).name;

  it('requires a name that is not only spaces', () => {
    expect(required('')).toBe('This field is required');
    expect(required(' '.repeat(3))).toBe('This field is required');
    expect(required('docs')).toBe(true);
  });

  it('limits names to 100 characters like the backend', () => {
    expect(maxLength('a'.repeat(100))).toBe(true);
    expect(maxLength('a'.repeat(101))).toBe('Use at most 100 characters');
  });

  it('refuses a name that another tag of the type has, ignoring case', () => {
    expect(unique(' docs ')).toBe('A tag named “docs” already exists.');
    expect(unique('Videos')).toBe(true);
  });

  it('lets the edited tag keep its own name', () => {
    const uniqueForTools = getRules(TagType.Website, tags, 2).name[2];

    expect(uniqueForTools('tools')).toBe(true);
    expect(uniqueForTools('docs')).toBe('A tag named “docs” already exists.');
  });

  it('names show tags categories in the message', () => {
    const uniqueCategory = getRules(TagType.Show, tags).name[2];

    expect(uniqueCategory('docs')).toBe('A category named “docs” already exists.');
  });

  it('limits icon names to 255 characters like the backend', () => {
    const [iconLength] = getRules(TagType.Website, tags).icon;

    expect(iconLength('a'.repeat(255))).toBe(true);
    expect(iconLength('a'.repeat(256))).toBe('Use at most 255 characters');
  });
});
