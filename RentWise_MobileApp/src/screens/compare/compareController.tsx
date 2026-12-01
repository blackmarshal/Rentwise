import { bookmarkApi, getStoredToken } from '../../networking/apiClient';
import {
  getAppStateSnapshot,
  patchAppState,
  setActiveMainTab,
  subscribeAppState,
} from '../../services/appStorage';
import { MainTabKey, Property } from '../../types';

export const getCompareState = () => {
  const snap = getAppStateSnapshot();
  const items: Property[] = snap.compareIds
    .map(id => snap.properties.find(p => p.id === id))
    .filter((p): p is Property => Boolean(p));
  return { items, compareIds: snap.compareIds };
};

export const subscribeCompareState = (
  cb: (next: ReturnType<typeof getCompareState>) => void
) => subscribeAppState(() => cb(getCompareState()));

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

export const clearCompare = async () => {
  patchAppState({ compareIds: [] });
  if (await getStoredToken()) {
    bookmarkApi.clearCompare().catch(() => {});
  }
};

export const switchTab = (tab: MainTabKey) => setActiveMainTab(tab);
