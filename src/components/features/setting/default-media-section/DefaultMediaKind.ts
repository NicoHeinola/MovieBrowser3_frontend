import type { Component } from 'vue';

/** What differs between the default videos and the default backgrounds. */
export interface DefaultMediaKind {
  icon: string;
  iconColor: string;
  title: string;
  subtitle: string;
  /** The text shown when there are no urls. */
  emptyText: string;
  addText: string;
  /** The snackbar text after a url is removed. */
  removedText: string;
  /** i18n key of the remove confirmation. */
  removeConfirmKey: string;
  urls: string[];
  /** The dialog that adds a url. */
  addDialog: Component;
  /**
   * Removes a url from the setting.
   * @param url - The url to remove.
   * @returns A promise that resolves when the setting is saved.
   */
  remove: (url: string) => Promise<void>;
}
