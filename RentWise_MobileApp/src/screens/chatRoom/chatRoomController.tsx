import { chatApi, getStoredToken } from '../../networking/apiClient';
import { getAppStateSnapshot, patchAppState, subscribeAppState } from '../../services/appStorage';

export const getThread = (threadId?: string) => {
  const chats = getAppStateSnapshot().chats;
  const targetId = threadId || chats[0]?.id;
  return chats.find(c => c.id === targetId) || chats[0];
};

export const subscribeThread = (
  threadId: string | undefined,
  cb: (thread: ReturnType<typeof getThread>) => void
) => subscribeAppState(() => cb(getThread(threadId)));

export const sendMessage = async (threadId: string, text: string) => {
  const clean = text.trim();
  if (!clean) return;
  const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const optimisticMsg = {
    id: `msg-${Date.now()}`,
    sender: 'me' as const,
    text: clean,
    timestamp: nowLabel,
    read: true,
  };

  patchAppState({
    chats: getAppStateSnapshot().chats.map(thread =>
      thread.id === threadId
        ? {
            ...thread,
            lastMessage: clean,
            lastMessageSender: 'me' as const,
            lastTimestamp: nowLabel,
            unreadCount: 0,
            messages: [...thread.messages, optimisticMsg],
          }
        : thread
    ),
  });

  if (await getStoredToken()) {
    try {
      const res = await chatApi.sendMessage(threadId, clean);
      if (res?.thread) {
        patchAppState({
          chats: getAppStateSnapshot().chats.map(t => (t.id === threadId ? res.thread : t)),
        });
      }
    } catch (err: any) {
      patchAppState({ lastError: err?.message || 'Message queued offline' }, false);
    }
  }
};

export const flagChatThread = async (threadId: string) => {
  if (await getStoredToken()) {
    await chatApi.report(threadId);
  }
};
