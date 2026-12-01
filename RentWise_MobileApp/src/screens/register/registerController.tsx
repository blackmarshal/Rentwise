import { authApi, mediaApi, saveAuthTokens } from '../../networking/apiClient';
import { getAppStateSnapshot, mapServerUser, patchAppState } from '../../services/appStorage';
import { PickedMedia } from '../../types';

export const getInitialUser = () => getAppStateSnapshot().user;

export const uploadProfilePhoto = async (media: PickedMedia) => {
  const uploaded = await mediaApi.uploadSingle(media, 'profile');
  return uploaded.relativeUrl || uploaded.url;
};

export const registerAccount = async (payload: Record<string, any>) => {
  const res = await authApi.register(payload);
  const currentUser = getAppStateSnapshot().user;
  if (res.token) {
    await saveAuthTokens(res.token, res.refreshToken);
    patchAppState({ isAuthenticated: true });
  }
  patchAppState({ user: mapServerUser(res.user, currentUser) });
  return { devOtp: res.otp?.devOtp };
};
