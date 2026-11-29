/** The folders of `src/components`. Each holds component namespaces (`components/show/show-card`). */
export const COMPONENT_FOLDERS = {
  /** The folder of every component namespace. */
  root: '/src/components/',
  /** Generic components. They know no domain. */
  common: '/src/components/common/',
  /** The app's frame: the top navigation and the dialog and snackbar providers. It mounts features. */
  app: '/src/components/app/',
} as const;
