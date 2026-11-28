import { describe, expect, it } from 'vitest';

import { getRules } from '../tagCreateDialogRules';

describe('tagCreateDialogRules', () => {
  const [required, maxLength, unique] = getRules([{ id: 1, name: 'Docs' }]).name;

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
    expect(unique('Tools')).toBe(true);
  });
});
