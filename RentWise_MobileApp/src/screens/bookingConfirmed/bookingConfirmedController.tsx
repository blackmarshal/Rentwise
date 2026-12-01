import { bookingApi, chatApi, getStoredToken } from '../../networking/apiClient';
import { getAppStateSnapshot, patchAppState, setActiveMainTab } from '../../services/appStorage';
import { ChatThread } from '../../types';

export const getConfirmedBookingData = () => {
  const snap = getAppStateSnapshot();
  return {
    activeBooking: snap.activeBooking,
    properties: snap.properties,
  };
};

export const getAgreementSummary = (bookingId: string) =>
  bookingApi.getAgreement(bookingId);

export const switchToHomeTab = () => {
  setActiveMainTab('Home');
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
      if (err?.code !== 'OFFLINE' && err?.code !== 'TIMEOUT') throw err;
    }
  }
  if (existing) return existing;
  const created: ChatThread = {
    id: `chat-${Date.now()}`,
    name: payload.name,
    roleLabel: payload.roleLabel || 'Verified Landlord',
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
