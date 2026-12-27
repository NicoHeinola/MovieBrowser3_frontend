import type { AvailableUpdate } from './AvailableUpdate';
import type { AppVersion } from '@/interfaces/api/models/AppVersion';
import { useQueryClient } from '@tanstack/vue-query';
import { computed, ref } from 'vue';

import { useAPIQuery } from '@/composables/common/api/useAPIQuery';
import { appVersionService } from '@/services/version/appVersionService';
import { useAuthStore } from '@/stores/auth/useAuthStore';
import { AppVersionQueryKey } from './appVersionQueryKey';
import { getAvailableUpdate } from './getAvailableUpdate';
import { UpdateCheckResult } from './UpdateCheckResult';

/**
 * Checks once per page load (and after an admin logs in) for a newer MovieBrowser3 release, and again when asked.
 * @returns `update` (`null` when there is none), `checkForUpdates`, and `isChecking` while it runs.
 */
export const useUpdateNotice = () => {
  const authStore = useAuthStore();
  const queryClient = useQueryClient();

  // Silent: the admin did not ask for this check, and an older backend without the endpoint fails it
  const query = useAPIQuery<AppVersion>(
    {
      queryKey: [AppVersionQueryKey.UpdateNotice],
      queryFn: () => appVersionService.get(),
      // Admins only: the endpoint answers 401 to guests and 403 to other users.
      enabled: computed<boolean>(() => authStore.isAuthenticated && authStore.isAdmin),
      // Once per page load: a release takes effect on reload anyway, and logout clears the cache for the next admin.
      staleTime: Infinity,
      retry: false,
    },
    { isSilent: true },
  );

  /** The update to show, or `null` when there is none or the check has not answered yet. */
  const update = computed<AvailableUpdate | null>(() =>
    query.data.value ? getAvailableUpdate(query.data.value, __APP_VERSION__) : null,
  );

  /** Whether a check that the admin asked for is running. */
  const isChecking = ref<boolean>(false);

  /**
   * Asks for the newest releases now and updates `update`.
   * @returns How the check ended.
   * @throws When the request fails.
   */
  const checkForUpdates = async (): Promise<UpdateCheckResult> => {
    isChecking.value = true;

    try {
      const appVersion = await appVersionService.get(true);

      // The page load's check can still run, and its older answer must not replace this one
      await queryClient.cancelQueries({ queryKey: [AppVersionQueryKey.UpdateNotice] });
      // A half that GitHub did not answer keeps what an earlier check found
      queryClient.setQueryData<AppVersion>([AppVersionQueryKey.UpdateNotice], (previous) => ({
        backend: appVersion.backend.latest === null ? (previous?.backend ?? appVersion.backend) : appVersion.backend,
        frontend:
          appVersion.frontend.latest === null ? (previous?.frontend ?? appVersion.frontend) : appVersion.frontend,
      }));

      if (getAvailableUpdate(appVersion, __APP_VERSION__) !== null) {
        return UpdateCheckResult.Available;
      }

      const isComplete = appVersion.backend.latest !== null && appVersion.frontend.latest !== null;

      return isComplete ? UpdateCheckResult.UpToDate : UpdateCheckResult.Failed;
    } finally {
      isChecking.value = false;
    }
  };

  return {
    checkForUpdates,
    isChecking,
    update,
  };
};
