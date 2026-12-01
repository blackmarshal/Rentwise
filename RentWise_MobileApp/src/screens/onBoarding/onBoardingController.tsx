import { getStoredToken, userApi } from '../../networking/apiClient';
import { getAppStateSnapshot, patchAppState } from '../../services/appStorage';
import { OnboardingPreferences } from '../../types';

export const getPreferences = (): OnboardingPreferences =>
  getAppStateSnapshot().preferences;

export const updatePreferences = async (
  patch: Partial<OnboardingPreferences>
): Promise<OnboardingPreferences> => {
  const next = { ...getAppStateSnapshot().preferences, ...patch };
  patchAppState({ preferences: next });
  if (await getStoredToken()) {
    try {
      await userApi.updatePreferences(patch);
    } catch {
      // Preferences cached locally
    }
  }
  return next;
};
