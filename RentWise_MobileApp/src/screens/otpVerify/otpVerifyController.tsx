import { authApi, saveAuthTokens } from '../../networking/apiClient';
import {
  getAppStateSnapshot,
  mapServerUser,
  patchAppState,
  syncAllServerData,
} from '../../services/appStorage';

export const verifyOtpAndSignIn = async (payload: Record<string, any>) => {
  const res = await authApi.verifyOtp(payload);
  await saveAuthTokens(res.token, res.refreshToken);
  patchAppState({
    isAuthenticated: true,
    user: mapServerUser(res.user, getAppStateSnapshot().user),
  });
  await syncAllServerData();
  return { isNewUser: Boolean(res.isNewUser) };
};

export const sendOtpCode = async (phone: string, purpose: 'login' | 'register' = 'login') => {
  const res = await authApi.sendOtp(phone, purpose);
  return { devOtp: res.devOtp };
};
