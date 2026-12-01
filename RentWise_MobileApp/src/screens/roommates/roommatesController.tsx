import {
  chatApi,
  getStoredToken,
  notificationApi,
  roommateApi,
  userApi,
} from '../../networking/apiClient';
import {
  getAppStateSnapshot,
  mapServerUser,
  patchAppState,
  subscribeAppState,
  syncAllServerData,
} from '../../services/appStorage';
import { ChatThread, UserProfile } from '../../types';

export const getRoommatesState = () => {
  const snap = getAppStateSnapshot();
  return {
    roommates: snap.roommates,
    user: snap.user,
  };
};

export const subscribeRoommatesState = (
  cb: (next: ReturnType<typeof getRoommatesState>) => void
) => subscribeAppState(() => cb(getRoommatesState()));

export const refreshRoommates = async () => {
  patchAppState({ lastError: null }, false);
  await syncAllServerData();
  return getRoommatesState();
};

export const toggleConnectRoommate = async (id: string) => {
  const current = getAppStateSnapshot().roommates;
  patchAppState({
    roommates: current.map(r => (r.id === id ? { ...r, connected: !r.connected } : r)),
  });
  if (await getStoredToken()) {
    try {
      const updated = await roommateApi.connect(id);
      patchAppState({
        roommates: getAppStateSnapshot().roommates.map(r =>
          r.id === id ? { ...r, connected: Boolean(updated.connected) } : r
        ),
      });
      const notifRes = await notificationApi.list().catch(() => null);
      if (notifRes?.notifications) {
        patchAppState({ notifications: notifRes.notifications });
      }
    } catch {
      // optimistic preserved
    }
  }
};

export const updateUser = async (patch: Partial<UserProfile>) => {
  patchAppState({ user: { ...getAppStateSnapshot().user, ...patch } });
  if (await getStoredToken()) {
    try {
      const updated = await userApi.updateProfile(patch);
      patchAppState({ user: mapServerUser(updated, getAppStateSnapshot().user) });
    } catch {
      // optimistic preserved
    }
  }
};

export const startChatThread = async (payload: {
  name: string;
  roleLabel?: string;
  locality?: string;
  isLandlord?: boolean;
}) => {
  const chats = getAppStateSnapshot().chats;
  const existing = chats.find(c => c.name.toLowerCase() === payload.name.toLowerCase());
  if (await getStoredToken()) {
    try {
      const thread = await chatApi.start(payload);
      const latestChats = getAppStateSnapshot().chats;
      const has = latestChats.some(t => t.id === thread.id);
      patchAppState({
        chats: has
          ? latestChats.map(t => (t.id === thread.id ? thread : t))
          : [thread, ...latestChats],
      });
      return thread;
    } catch (err: any) {
      if (err?.code !== 'OFFLINE' && err?.code !== 'TIMEOUT') throw err;
    }
  }
  if (existing) return existing;
  const created: ChatThread = {
    id: `chat-${Date.now()}`,
    name: payload.name,
    roleLabel: payload.roleLabel || 'Roommate Match',
    locality: payload.locality || 'Baner',
    verified: true,
    unreadCount: 0,
    lastMessage: 'Start a conversation',
    lastMessageSender: 'other',
    lastTimestamp: 'Just now',
    isLandlord: payload.isLandlord ?? false,
    messages: [],
  };
  patchAppState({ chats: [created, ...chats] });
  return created;
};
