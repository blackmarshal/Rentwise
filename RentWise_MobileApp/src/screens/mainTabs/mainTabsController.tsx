import {
  getAppStateSnapshot,
  setActiveMainTab,
  subscribeAppState,
} from '../../services/appStorage';
import { MainTabKey } from '../../types';

export const getTabsState = () => {
  const snap = getAppStateSnapshot();
  return {
    activeTab: snap.activeTab,
    compareCount: snap.compareIds.length,
    unreadChatCount: snap.chats.reduce((sum, c) => sum + Number(c.unreadCount || 0), 0),
  };
};

export const selectTab = (tab: MainTabKey) => {
  setActiveMainTab(tab);
};

export const subscribeTabsState = (
  cb: (next: ReturnType<typeof getTabsState>) => void
) => {
  return subscribeAppState(snap => {
    cb({
      activeTab: snap.activeTab,
      compareCount: snap.compareIds.length,
      unreadChatCount: snap.chats.reduce((sum, c) => sum + Number(c.unreadCount || 0), 0),
    });
  });
};
