import { getStoredToken, notificationApi } from '../../networking/apiClient';
import {
  getAppStateSnapshot,
  patchAppState,
  subscribeAppState,
  syncAllServerData,
} from '../../services/appStorage';

export const getNotificationsState = () => getAppStateSnapshot().notifications;

export const subscribeNotificationsState = (
  cb: (items: ReturnType<typeof getNotificationsState>) => void
) => subscribeAppState(snap => cb(snap.notifications));

export const refreshNotifications = async () => {
  patchAppState({ lastError: null }, false);
  await syncAllServerData();
  return getNotificationsState();
};

export const markNotificationRead = async (id: string) => {
  patchAppState({
    notifications: getAppStateSnapshot().notifications.map(n =>
      n.id === id ? { ...n, unread: false } : n
    ),
  });
  if (await getStoredToken()) {
    notificationApi.markRead(id).catch(() => {});
  }
};

export const markAllNotificationsRead = async () => {
  patchAppState({
    notifications: getAppStateSnapshot().notifications.map(n => ({ ...n, unread: false })),
  });
  if (await getStoredToken()) {
    notificationApi.markAllRead().catch(() => {});
  }
};
