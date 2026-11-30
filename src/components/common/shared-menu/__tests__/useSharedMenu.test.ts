import { describe, expect, it } from 'vitest';

import { useSharedMenu } from '../useSharedMenu';

/**
 * Builds a click on a button, as the menu's `toggle` gets it.
 * @param button - The clicked button.
 * @returns The click.
 */
const clickOn = (button: HTMLElement): MouseEvent => ({ currentTarget: button }) as unknown as MouseEvent;

describe('useSharedMenu', () => {
  it('opens at the clicked button for its item', () => {
    const menu = useSharedMenu<string>();
    const button = document.createElement('button');

    menu.toggle(clickOn(button), 'first');

    expect(menu.isShown.value).toBe(true);
    expect(menu.activator.value).toBe(button);
    expect(menu.item.value).toBe('first');
  });

  it('closes on a second click on the same button', () => {
    const menu = useSharedMenu<string>();
    const button = document.createElement('button');

    menu.toggle(clickOn(button), 'first');
    menu.toggle(clickOn(button), 'first');

    expect(menu.isShown.value).toBe(false);
  });

  it('moves to another button and its item while open', () => {
    const menu = useSharedMenu<string>();
    const firstButton = document.createElement('button');
    const secondButton = document.createElement('button');

    menu.toggle(clickOn(firstButton), 'first');
    menu.toggle(clickOn(secondButton), 'second');

    expect(menu.isShown.value).toBe(true);
    expect(menu.activator.value).toBe(secondButton);
    expect(menu.item.value).toBe('second');
  });

  it('opens again at the same button after it closed', () => {
    const menu = useSharedMenu<string>();
    const button = document.createElement('button');

    menu.toggle(clickOn(button), 'first');
    menu.close();
    menu.toggle(clickOn(button), 'first');

    expect(menu.isShown.value).toBe(true);
  });

  it('stays open at a new button when the click there also counts as outside', () => {
    const menu = useSharedMenu<string>();
    const firstButton = document.createElement('button');
    const secondButton = document.createElement('button');
    const icon = document.createElement('i');
    secondButton.append(icon);

    menu.toggle(clickOn(firstButton), 'first');
    menu.toggle(clickOn(secondButton), 'second');
    // Vuetify reports the click on the new button as outside the menu.
    menu.handleClickOutside({ target: icon } as unknown as MouseEvent);

    expect(menu.isShown.value).toBe(true);
    expect(menu.item.value).toBe('second');
  });

  it('closes on a click elsewhere', () => {
    const menu = useSharedMenu<string>();
    const button = document.createElement('button');

    menu.toggle(clickOn(button), 'first');
    menu.handleClickOutside({ target: document.body } as unknown as MouseEvent);

    expect(menu.isShown.value).toBe(false);
  });

  it('closes on Escape, and not on other keys', () => {
    const menu = useSharedMenu<string>();
    const button = document.createElement('button');

    menu.toggle(clickOn(button), 'first');
    menu.handleKeydown(new KeyboardEvent('keydown', { key: 'ArrowDown' }));

    expect(menu.isShown.value).toBe(true);

    menu.handleKeydown(new KeyboardEvent('keydown', { key: 'Escape' }));

    expect(menu.isShown.value).toBe(false);
  });
});
