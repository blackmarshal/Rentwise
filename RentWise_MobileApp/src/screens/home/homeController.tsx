import { INITIAL_FILTERS } from '../../data/mockData';
import { bookmarkApi, getStoredToken } from '../../networking/apiClient';
import {
  filterPropertyList,
  getAppStateSnapshot,
  patchAppState,
  setActiveMainTab,
  subscribeAppState,
  syncAllServerData,
} from '../../services/appStorage';
import { FilterState, MainTabKey } from '../../types';

export const getHomeState = () => {
  const snap = getAppStateSnapshot();
  return {
    user: snap.user,
    preferences: snap.preferences,
    filteredProperties: filterPropertyList(snap.properties, snap.filters, snap.searchQuery),
    filters: snap.filters,
    searchQuery: snap.searchQuery,
    savedIds: snap.savedIds,
    compareIds: snap.compareIds,
    unreadNotifications: snap.notifications.filter(n => n.unread).length,
  };
};

export const subscribeHomeState = (
  cb: (next: ReturnType<typeof getHomeState>) => void
) => {
  let prev = getHomeState();
  return subscribeAppState(() => {
    const next = getHomeState();
    if (
      next.user === prev.user &&
      next.preferences === prev.preferences &&
      next.filteredProperties === prev.filteredProperties &&
      next.filters === prev.filters &&
      next.searchQuery === prev.searchQuery &&
      next.savedIds === prev.savedIds &&
      next.compareIds === prev.compareIds &&
      next.unreadNotifications === prev.unreadNotifications
    ) {
      return;
    }
    prev = next;
    cb(next);
  });
};

export const refreshHomeFeed = async () => {
  patchAppState({ lastError: null }, false);
  await syncAllServerData();
  return getHomeState();
};

export const updateFilters = (patch: Partial<FilterState>) => {
  const next = { ...getAppStateSnapshot().filters, ...patch };
  patchAppState({ filters: next }, false);
};

export const resetFilters = () => {
  patchAppState({ filters: INITIAL_FILTERS }, false);
};

export const toggleSavedProperty = async (id: string) => {
  const current = getAppStateSnapshot().savedIds;
  const optimistic = current.includes(id)
    ? current.filter(item => item !== id)
    : [...current, id];
  patchAppState({ savedIds: optimistic });

  if (await getStoredToken()) {
    try {
      const res = await bookmarkApi.toggleSaved(id);
      if (Array.isArray(res?.savedIds)) {
        patchAppState({ savedIds: res.savedIds });
      }
    } catch {
      // optimistic state preserved
    }
  }
};

export const toggleCompareProperty = async (id: string) => {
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
      if (Array.isArray(res?.compareIds)) {
        patchAppState({ compareIds: res.compareIds });
      }
    } catch {
      // optimistic state preserved
    }
  }
};

export const switchTab = (tab: MainTabKey) => {
  setActiveMainTab(tab);
};
