import type { Ref } from 'vue';

import { ref } from 'vue';

/** One menu that many buttons open, each for its own item, such as the rows of a table. */
export interface SharedMenuState<T> {
  /** Whether the menu is open. */
  isShown: Ref<boolean>;
  /** The button the menu opens at. */
  activator: Ref<HTMLElement | undefined>;
  /** The item of the button that opened the menu, or `null` before the first open. */
  item: Ref<T | null>;
  /** Opens the menu at the clicked button for its item, or closes it on a second click on the same button. */
  toggle: (event: MouseEvent, item: T) => void;
  /** Closes the menu. */
  close: () => void;
  /** For the menu's `click:outside`: closes the menu, unless the click was on the button it opens at now. */
  handleClickOutside: (event: MouseEvent) => void;
  /** For the menu's `keydown`: closes the menu on Escape. */
  handleKeydown: (event: KeyboardEvent) => void;
}

/**
 * The state of a `shared-menu`. One menu serves every button: a `v-menu` for each row of a table mounts a component
 * for each, and makes a page of rows slow to open.
 * @returns The menu's state, and `toggle` for the buttons' clicks.
 */
export const useSharedMenu = <T>(): SharedMenuState<T> => {
  const isShown = ref<boolean>(false);
  const activator = ref<HTMLElement | undefined>(undefined);
  const item = ref<T | null>(null) as Ref<T | null>;

  const close = (): void => {
    isShown.value = false;
  };

  const toggle = (event: MouseEvent, clickedItem: T): void => {
    const button = event.currentTarget as HTMLElement;

    // The menu doesn't count a click on its own button as outside, so that click has to close it here.
    if (isShown.value && activator.value === button) {
      close();

      return;
    }

    activator.value = button;
    item.value = clickedItem;
    isShown.value = true;
  };

  const handleClickOutside = (event: MouseEvent): void => {
    // `toggle` already moved the menu to the clicked button, which Vuetify still counts as outside the menu.
    if (event.target instanceof Node && activator.value?.contains(event.target)) {
      return;
    }

    close();
  };

  const handleKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      close();
    }
  };

  return {
    isShown,
    activator,
    item,
    toggle,
    close,
    handleClickOutside,
    handleKeydown,
  };
};
