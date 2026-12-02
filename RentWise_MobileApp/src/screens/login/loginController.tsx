import { authApi, getStoredToken, userApi } from '../../networking/apiClient';
import {
  establishAuthenticatedSession,
  getAppStateSnapshot,
  mapServerUser,
  patchAppState,
} from '../../services/appStorage';

export const getInitialPhone = () => {
  const snap = getAppStateSnapshot();
  if (!snap.isAuthenticated && snap.user.id === 'user-demo-1') {
    return '';
  }
  return snap.user.phone || '';
};

export const savePhoneLocally = async (phone: string) => {
  const current = getAppStateSnapshot().user;
  patchAppState({ user: { ...current, phone } }, false);
  if (await getStoredToken()) {
    try {
      const updated = await userApi.updateProfile({ phone });
      patchAppState({ user: mapServerUser(updated, getAppStateSnapshot().user) });
    } catch {
      // keep local phone
    }
  }
};

export const sendOtpCode = async (phone: string, purpose: 'login' | 'register' = 'login') => {
  const res = await authApi.sendOtp(phone, purpose);
  return { devOtp: res.devOtp };
};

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
