import { getStoredToken, mediaApi, userApi } from '../../networking/apiClient';
import { getAppStateSnapshot, mapServerUser, patchAppState } from '../../services/appStorage';
import { OnboardingPreferences, PickedMedia, UserProfile } from '../../types';

export const getEditProfileInitialData = () => {
  const snap = getAppStateSnapshot();
  return { user: snap.user, preferences: snap.preferences };
};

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

export const uploadProfilePhoto = async (media: PickedMedia) => {
  const uploaded = await mediaApi.uploadSingle(media, 'profile');
  const url = uploaded.relativeUrl || uploaded.url;
  await updateUser({ profilePhoto: url });
  return url;
};

export const updatePreferences = async (patch: Partial<OnboardingPreferences>) => {
  const next = { ...getAppStateSnapshot().preferences, ...patch };
  patchAppState({ preferences: next });
  if (await getStoredToken()) {
    try {
      await userApi.updatePreferences(patch);
    } catch (err: any) {
      patchAppState({ lastError: err?.message || 'Preferences cached locally' }, false);
    }
  }
};
