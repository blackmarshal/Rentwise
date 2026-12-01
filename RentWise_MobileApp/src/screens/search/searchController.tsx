import { getStoredToken, userApi } from '../../networking/apiClient';
import { getAppStateSnapshot, patchAppState, setActiveMainTab } from '../../services/appStorage';

export const getSearchState = () => {
  const snap = getAppStateSnapshot();
  return {
    searchQuery: snap.searchQuery,
    recentSearches: snap.recentSearches,
  };
};

export const setSearchQuery = (q: string) => {
  patchAppState({ searchQuery: q }, false);
};

export const addRecentSearch = (term: string) => {
  const clean = term.trim();
  if (!clean) return;
  const current = getAppStateSnapshot().recentSearches;
  const next = [clean, ...current.filter(t => t !== clean)].slice(0, 6);
  patchAppState({ recentSearches: next });
  getStoredToken().then(token => {
    if (token) userApi.updateProfile({ recentSearches: next }).catch(() => {});
  });
};

export const updateTargetArea = async (targetArea: string) => {
  const next = { ...getAppStateSnapshot().preferences, targetArea };
  patchAppState({ preferences: next });
  if (await getStoredToken()) {
    userApi.updatePreferences({ targetArea }).catch(() => {});
  }
};

export const switchToHomeTab = () => {
  setActiveMainTab('Home');
};
