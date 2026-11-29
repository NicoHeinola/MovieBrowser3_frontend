import type { SnackbarApi } from '@/interfaces/common/snackbar/SnackbarApi';
import type { InjectionKey } from 'vue';

/** The key that `SnackbarProvider` provides its API under, for `useSnackbar`. */
export const snackbarApiKey: InjectionKey<SnackbarApi> = Symbol('snackbarApi');
