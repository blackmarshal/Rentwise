import { authApi, mediaApi } from '../../networking/apiClient';
import {
  establishAuthenticatedSession,
  getAppStateSnapshot,
  mapServerUser,
  patchAppState,
} from '../../services/appStorage';
import { PickedMedia } from '../../types';

export const getInitialUser = () => getAppStateSnapshot().user;

export const uploadProfilePhoto = async (media: PickedMedia) => {
  const uploaded = await mediaApi.uploadSingle(media, 'profile');
  return uploaded.relativeUrl || uploaded.url;
};

export const registerAccount = async (payload: Record<string, any>) => {
  const res = await authApi.register(payload);
  const currentUser = getAppStateSnapshot().user;
  if (res.token && !res.otp) {
    await establishAuthenticatedSession({
      user: res.user,
      token: res.token,
      refreshToken: res.refreshToken,
    });
  } else {
    patchAppState({ user: mapServerUser(res.user, currentUser) }, false);
  }
  return { devOtp: res.otp?.devOtp };
};
