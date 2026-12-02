import {
  authApi,
  getStoredToken,
  userApi,
} from '../../networking/apiClient';
import {
  getServerRootUrl,
  markServerReachable,
  probeServerHealth,
  setCustomServerUrl,
} from '../../networking/Api';
import {
  clearAuthenticatedSession,
  getAppStateSnapshot,
  mapServerUser,
  patchAppState,
  retryServerConnection,
  subscribeAppState,
} from '../../services/appStorage';
import { checkForAppUpdate } from '../../services/appUpdateService';
import { APP_BUILD_NUMBER, APP_VERSION } from '../../configs/appVersion';
import { UserProfile } from '../../types';

export const getSettingsState = () => {
  const snap = getAppStateSnapshot();
  return {
    user: snap.user,
    networkStatus: snap.networkStatus,
    appUpdate: snap.appUpdate,
  };
};

export const getInstalledAppVersion = () => ({
  version: APP_VERSION,
  buildNumber: APP_BUILD_NUMBER,
});

export const checkUpdatesManually = () =>
  checkForAppUpdate({ forceNetwork: true, ignoreDismissal: true });

export const subscribeSettingsState = (
  cb: (next: ReturnType<typeof getSettingsState>) => void
) => subscribeAppState(() => cb(getSettingsState()));

export const getActiveServerUrl = () => getServerRootUrl();

export const updateUser = async (patch: Partial<UserProfile>) => {
  const nextLocal = { ...getAppStateSnapshot().user, ...patch };
  patchAppState({ user: nextLocal });
  if (await getStoredToken()) {
    try {
      const updated = await userApi.updateProfile(patch);
      patchAppState({ user: mapServerUser(updated, getAppStateSnapshot().user) });
    } catch (err: any) {
      patchAppState({ lastError: err?.message || 'Saved locally (offline)' }, false);
    }
  }
};

export const testAndSaveServerUrl = async (serverInput: string): Promise<string> => {
  const normalized = await setCustomServerUrl(serverInput);
  const timeout = normalized.startsWith('https://') ? 45000 : 3500;
  const reachable = await probeServerHealth(normalized, timeout);
  if (!reachable) {
    throw new Error(`Could not reach backend at ${normalized}. Check server & URL.`);
  }
  markServerReachable(normalized);
  await authApi.health();
  await retryServerConnection();
  return normalized;
};

export const signOut = async () => {
  await clearAuthenticatedSession({ redirectToLogin: false });
};
