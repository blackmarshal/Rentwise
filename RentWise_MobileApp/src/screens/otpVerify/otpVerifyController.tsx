import { authApi } from '../../networking/apiClient';
import { establishAuthenticatedSession } from '../../services/appStorage';

export const verifyOtpAndSignIn = async (payload: Record<string, any>) => {
  const res = await authApi.verifyOtp(payload);
  await establishAuthenticatedSession({
    user: res.user,
    token: res.token,
    refreshToken: res.refreshToken,
  });
  return { isNewUser: Boolean(res.isNewUser) };
};

export const sendOtpCode = async (phone: string, purpose: 'login' | 'register' = 'login') => {
  const res = await authApi.sendOtp(phone, purpose);
  return { devOtp: res.devOtp };
};
