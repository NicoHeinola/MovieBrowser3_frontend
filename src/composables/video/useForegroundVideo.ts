import type { Ref } from 'vue';
import { onBeforeUnmount, watch } from 'vue';

import { useVideoAudioStore } from '@/stores/video/useVideoAudioStore';

/**
 * Lets a drawer's video play in front of the page while the drawer is open, so page videos such as the home banner
 * stop for it.
 * @param isShown - Whether the drawer is open.
 * @returns void
 */
export const useForegroundVideo = (isShown: Ref<boolean>): void => {
  const { claimForeground } = useVideoAudioStore();

  /** Releases this drawer's claim on the sound, while it is open. */
  let releaseForeground: (() => void) | null = null;

  watch(
    isShown,
    (shown) => {
      if (shown) {
        releaseForeground ??= claimForeground();
        return;
      }

      releaseForeground?.();
      releaseForeground = null;
    },
    { immediate: true },
  );

  onBeforeUnmount(() => {
    releaseForeground?.();
  });
};
