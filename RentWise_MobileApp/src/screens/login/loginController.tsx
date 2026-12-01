import { authApi, getStoredToken, saveAuthTokens, userApi } from '../../networking/apiClient';
import {
  getAppStateSnapshot,
  mapServerUser,
  patchAppState,
  syncAllServerData,
} from '../../services/appStorage';

export const getInitialPhone = () => getAppStateSnapshot().user.phone || '';

export const savePhoneLocally = async (phone: string) => {
  const current = getAppStateSnapshot().user;
  patchAppState({ user: { ...current, phone } });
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
