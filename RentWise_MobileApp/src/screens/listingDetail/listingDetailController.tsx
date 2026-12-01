import { bookmarkApi, chatApi, getStoredToken, propertyApi } from '../../networking/apiClient';
import { getAppStateSnapshot, patchAppState, subscribeAppState } from '../../services/appStorage';
import { ChatThread } from '../../types';

export const getListingDetailState = (propertyId?: string) => {
  const snap = getAppStateSnapshot();
  const targetId = propertyId || snap.properties[0]?.id;
  const property = snap.properties.find(p => p.id === targetId) || snap.properties[0];
  return {
    property,
    savedIds: snap.savedIds,
    compareIds: snap.compareIds,
  };
};

export const subscribeListingDetailState = (
  propertyId: string | undefined,
  cb: (next: ReturnType<typeof getListingDetailState>) => void
) => subscribeAppState(() => cb(getListingDetailState(propertyId)));

export const fetchPropertyDetails = async (id: string) => {
  try {
    const detail = await propertyApi.details(id);
    const props = getAppStateSnapshot().properties;
    patchAppState({
      properties: props.map(p => (p.id === id ? detail : p)),
    });
    return detail;
  } catch {
    return getAppStateSnapshot().properties.find(p => p.id === id) || null;
  }
};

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

export const startChatThread = async (payload: {
  name: string;
  roleLabel?: string;
  propertyTitle?: string;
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
      if (err?.code !== 'OFFLINE' && err?.code !== 'TIMEOUT') {
        throw err;
      }
      patchAppState({ lastError: err?.message || 'Started local chat offline.' }, false);
    }
  }
  if (existing) return existing;
  const created: ChatThread = {
    id: `chat-${Date.now()}`,
    name: payload.name,
    roleLabel: payload.roleLabel || (payload.isLandlord ? 'Verified Landlord' : 'Roommate Match'),
    propertyTitle: payload.propertyTitle,
    locality: payload.locality || 'Baner',
    verified: true,
    unreadCount: 0,
    lastMessage: 'Start a conversation',
    lastMessageSender: 'other',
    lastTimestamp: 'Just now',
    isLandlord: payload.isLandlord ?? true,
    messages: [],
  };
  patchAppState({ chats: [created, ...chats] });
  return created;
};
