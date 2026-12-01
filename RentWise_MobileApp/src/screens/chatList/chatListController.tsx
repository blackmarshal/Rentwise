import { chatApi, getStoredToken } from '../../networking/apiClient';
import {
  getAppStateSnapshot,
  patchAppState,
  subscribeAppState,
  syncAllServerData,
} from '../../services/appStorage';
import { ChatThread } from '../../types';

export type InboxFilter = 'all' | 'unread' | 'landlords' | 'roommates';

export const getChatInboxState = () => {
  const chats = getAppStateSnapshot().chats;
  return {
    chats,
    unreadChatCount: chats.reduce((sum, c) => sum + Number(c.unreadCount || 0), 0),
  };
};

export const subscribeChatInboxState = (
  cb: (next: ReturnType<typeof getChatInboxState>) => void
) => subscribeAppState(() => cb(getChatInboxState()));

export const fetchChats = async (params?: { filter?: InboxFilter; q?: string }): Promise<ChatThread[]> => {
  if (await getStoredToken()) {
    try {
      const res = await chatApi.list(params);
      if (Array.isArray(res?.chats)) {
        if (!params?.q && (!params?.filter || params.filter === 'all')) {
          patchAppState({ chats: res.chats });
        }
        return res.chats;
      }
    } catch {
      // fall back to cached chats
    }
  }
  return getAppStateSnapshot().chats;
};

export const refreshInbox = async () => {
  patchAppState({ lastError: null }, false);
  await syncAllServerData();
  return getChatInboxState();
};

export const markThreadRead = async (threadId: string) => {
  patchAppState({
    chats: getAppStateSnapshot().chats.map(c =>
      c.id === threadId
        ? {
            ...c,
            unreadCount: 0,
            messages: (c.messages || []).map(m => ({ ...m, read: true })),
          }
        : c
    ),
  });
  if (await getStoredToken()) {
    chatApi.markRead(threadId).catch(() => {});
  }
};

export const markAllThreadsRead = async () => {
  patchAppState({
    chats: getAppStateSnapshot().chats.map(c => ({
      ...c,
      unreadCount: 0,
      messages: (c.messages || []).map(m => ({ ...m, read: true })),
    })),
  });
  if (await getStoredToken()) {
    chatApi.markAllRead().catch(() => {});
  }
};

export const togglePinThread = async (threadId: string) => {
  patchAppState({
    chats: getAppStateSnapshot().chats.map(c =>
      c.id === threadId ? { ...c, isPinned: !c.isPinned } : c
    ),
  });
  if (await getStoredToken()) {
    try {
      const updated = await chatApi.togglePin(threadId);
      if (updated?.id) {
        patchAppState({
          chats: getAppStateSnapshot().chats.map(c => (c.id === threadId ? updated : c)),
        });
      }
    } catch {
      // optimistic preserved
    }
  }
};
