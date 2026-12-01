import { bookmarkApi, getStoredToken } from '../../networking/apiClient';
import {
  getAppStateSnapshot,
  patchAppState,
  setActiveMainTab,
  subscribeAppState,
} from '../../services/appStorage';
import { FilterState, MainTabKey } from '../../types';

export const getExploreState = () => {
  const snap = getAppStateSnapshot();
  return {
    properties: snap.properties,
    savedIds: snap.savedIds,
    compareIds: snap.compareIds,
  };
};

export const subscribeExploreState = (
  cb: (next: ReturnType<typeof getExploreState>) => void
) => subscribeAppState(() => cb(getExploreState()));

export const updateFilters = (patch: Partial<FilterState>) => {
  patchAppState({ filters: { ...getAppStateSnapshot().filters, ...patch } }, false);
};

export const switchTab = (tab: MainTabKey) => setActiveMainTab(tab);

export const toggleSaved = async (id: string) => {
  const current = getAppStateSnapshot().savedIds;
  const optimistic = current.includes(id)
    ? current.filter(item => item !== id)
    : [...current, id];
  patchAppState({ savedIds: optimistic });
  if (await getStoredToken()) {
    try {
      const res = await bookmarkApi.toggleSaved(id);
      if (Array.isArray(res?.savedIds)) patchAppState({ savedIds: res.savedIds });
    } catch {
      // optimistic preserved
    }
  }
};

export const toggleCompare = async (id: string) => {
  const current = getAppStateSnapshot().compareIds;
  const optimistic = current.includes(id)
    ? current.filter(item => item !== id)
    : current.length >= 3
    ? [...current.slice(1), id]
    : [...current, id];
  patchAppState({ compareIds: optimistic });
  if (await getStoredToken()) {
    try {
      const res = await bookmarkApi.toggleCompare(id);
      if (Array.isArray(res?.compareIds)) patchAppState({ compareIds: res.compareIds });
    } catch {
      // optimistic preserved
    }
  }
};
