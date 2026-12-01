import { authApi, saveAuthTokens } from '../../networking/apiClient';
import {
  bootstrapAppStorage,
  getAppStateSnapshot,
  mapServerUser,
  patchAppState,
  syncAllServerData,
} from '../../services/appStorage';

export const bootstrapSession = async () => {
  const snap = await bootstrapAppStorage();
  return {
    isBootstrapping: snap.isBootstrapping,
    isAuthenticated: snap.isAuthenticated,
  };
};

export const signInWithGoogle = async () => {
  const { user } = getAppStateSnapshot();
  const res = await authApi.googleLogin({
    name: user.name,
    email: user.email,
    phone: user.phone,
  });
  await saveAuthTokens(res.token, res.refreshToken);
  patchAppState({
    isAuthenticated: true,
    user: mapServerUser(res.user, user),
  });
  await syncAllServerData();
  return res;
};
