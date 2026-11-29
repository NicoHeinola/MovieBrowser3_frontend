import type { DialogApi } from '@/interfaces/common/dialog/DialogApi';
import type { InjectionKey } from 'vue';

/** The key that `DialogProvider` provides its API under, for `useDialog`. */
export const dialogApiKey: InjectionKey<DialogApi> = Symbol('dialogApi');
