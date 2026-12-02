import { authApi } from '../../networking/apiClient';
import {
  bootstrapAppStorage,
  establishAuthenticatedSession,
  getAppStateSnapshot,
} from '../../services/appStorage';

export const bootstrapSession = async () => {
  const snap = await bootstrapAppStorage();
  return {
    isBootstrapping: snap.isBootstrapping,
    isAuthenticated: snap.isAuthenticated,
  };
};

export const checkLogin = bootstrapSession;

export const signInWithGoogle = async () => {
  const { user } = getAppStateSnapshot();
  const res = await authApi.googleLogin({
    ...(user.name ? { name: user.name } : {}),
    ...(user.email ? { email: user.email } : {}),
    ...(user.phone ? { phone: user.phone } : {}),
  });
  await establishAuthenticatedSession({
    user: res.user,
    token: res.token,
    refreshToken: res.refreshToken,
  });
  return res;
};
