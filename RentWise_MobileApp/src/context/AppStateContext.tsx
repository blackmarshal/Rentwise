import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_CHATS,
  INITIAL_FILTERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PREFERENCES,
  INITIAL_PROPERTIES,
  INITIAL_ROOMMATES,
  INITIAL_TENANTS,
  INITIAL_USER,
} from '../data/mockData';
import {
  BookingRecord,
  ChatThread,
  FilterState,
  NotificationItem,
  OnboardingPreferences,
  Property,
  RoommateProfile,
  TenantRecord,
  UserProfile,
} from '../types';

export type MainTabKey = 'Home' | 'Explore' | 'Compare' | 'Saved' | 'Profile';

interface AppStateContextValue {
  user: UserProfile;
  updateUser: (patch: Partial<UserProfile>) => void;
  preferences: OnboardingPreferences;
  updatePreferences: (patch: Partial<OnboardingPreferences>) => void;
  properties: Property[];
  addProperty: (property: Property) => void;
  updateProperty: (id: string, patch: Partial<Property>) => void;
  filteredProperties: Property[];
  filters: FilterState;
  updateFilters: (patch: Partial<FilterState>) => void;
  resetFilters: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  savedIds: string[];
  toggleSaved: (id: string) => void;
  compareIds: string[];
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
  roommates: RoommateProfile[];
  toggleConnectRoommate: (id: string) => void;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  chats: ChatThread[];
  sendMessage: (threadId: string, text: string) => void;
  markThreadRead: (threadId: string) => void;
  bookings: BookingRecord[];
  activeBooking: BookingRecord | null;
  setActiveBooking: (booking: BookingRecord | null) => void;
  saveBooking: (booking: BookingRecord) => void;
  tenants: TenantRecord[];
  sendRentReminder: (tenantId: string) => void;
  activeTab: MainTabKey;
  setActiveTab: (tab: MainTabKey) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [preferences, setPreferences] = useState<OnboardingPreferences>(INITIAL_PREFERENCES);
  const [properties, setProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Baner, Pune',
    'Within 1km of Infosys BTP',
    'Balewadi High Street',
  ]);
  const [savedIds, setSavedIds] = useState<string[]>(['prop-1', 'prop-2']);
  const [compareIds, setCompareIds] = useState<string[]>(['prop-1', 'prop-2']);
  const [roommates, setRoommates] = useState<RoommateProfile[]>(INITIAL_ROOMMATES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [chats, setChats] = useState<ChatThread[]>(INITIAL_CHATS);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [activeBooking, setActiveBooking] = useState<BookingRecord | null>(null);
  const [tenants, setTenants] = useState<TenantRecord[]>(INITIAL_TENANTS);
  const [activeTab, setActiveTab] = useState<MainTabKey>('Home');

  const updateUser = (patch: Partial<UserProfile>) =>
    setUser(prev => ({ ...prev, ...patch }));

  const updatePreferences = (patch: Partial<OnboardingPreferences>) =>
    setPreferences(prev => ({ ...prev, ...patch }));

  const addProperty = (property: Property) =>
    setProperties(prev => [property, ...prev]);

  const updateProperty = (id: string, patch: Partial<Property>) =>
    setProperties(prev => prev.map(p => (p.id === id ? { ...p, ...patch } : p)));

  const updateFilters = (patch: Partial<FilterState>) =>
    setFilters(prev => ({ ...prev, ...patch }));

  const resetFilters = () => setFilters(INITIAL_FILTERS);

  const addRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches(prev => [clean, ...prev.filter(t => t !== clean)].slice(0, 6));
  };

  const toggleSaved = (id: string) =>
    setSavedIds(prev => (prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]));

  const toggleCompare = (id: string) =>
    setCompareIds(prev => {
      if (prev.includes(id)) return prev.filter(item => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });

  const clearCompare = () => setCompareIds([]);

  const toggleConnectRoommate = (id: string) =>
    setRoommates(prev =>
      prev.map(r => (r.id === id ? { ...r, connected: !r.connected } : r))
    );

  const markNotificationRead = (id: string) =>
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, unread: false } : n)));

  const markAllNotificationsRead = () =>
    setNotifications(prev => prev.map(n => ({ ...n, unread: false })));

  const markThreadRead = (threadId: string) =>
    setChats(prev => prev.map(c => (c.id === threadId ? { ...c, unreadCount: 0 } : c)));

  const sendMessage = (threadId: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const nowLabel = 'Just now';
    setChats(prev =>
      prev.map(thread =>
        thread.id === threadId
          ? {
              ...thread,
              lastMessage: clean,
              lastTimestamp: nowLabel,
              unreadCount: 0,
              messages: [
                ...thread.messages,
                { id: `msg-${Date.now()}`, sender: 'me', text: clean, timestamp: nowLabel, read: true },
              ],
            }
          : thread
      )
    );
  };

  const saveBooking = (booking: BookingRecord) => {
    setActiveBooking(booking);
    setBookings(prev => {
      const exists = prev.some(b => b.id === booking.id);
      return exists ? prev.map(b => (b.id === booking.id ? booking : b)) : [booking, ...prev];
    });
  };

  const sendRentReminder = (tenantId: string) =>
    setTenants(prev =>
      prev.map(t => (t.id === tenantId ? { ...t, reminderSent: true } : t))
    );

  const filteredProperties = useMemo(() => {
    return properties
      .filter(p => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const hit =
            p.title.toLowerCase().includes(q) ||
            p.locality.toLowerCase().includes(q) ||
            p.nearestLandmark.toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (filters.quickChip === 'Move-in Ready' && p.moveInReadiness !== 'Immediate') return false;
        if (filters.quickChip === 'No Deposit' && p.cost.deposit > 0) return false;
        if (filters.quickChip === 'Food Included' && !p.foodIncluded) return false;
        if (filters.quickChip === 'Verified Only' && !p.verified) return false;
        if (p.cost.baseRent < filters.budgetMin || p.cost.baseRent > filters.budgetMax) return false;
        if (filters.amenities.length > 0 && !filters.amenities.every(a => p.amenities.includes(a))) {
          return false;
        }
        if (filters.foodPolicy !== 'Any') {
          if (filters.foodPolicy === 'Included' && !p.foodIncluded) return false;
          if (filters.foodPolicy !== 'Included' && p.foodType !== filters.foodPolicy) return false;
        }
        if (filters.depositTerm === 'No Deposit' && p.cost.deposit !== 0) return false;
        if (filters.depositTerm === 'Low Deposit' && p.cost.deposit > p.cost.baseRent) return false;
        if (filters.roomTypes.length > 0 && !filters.roomTypes.includes(p.roomType)) return false;
        if (filters.moveInReadiness !== 'Any' && p.moveInReadiness !== filters.moveInReadiness) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.rentScore - a.rentScore);
  }, [filters, properties, searchQuery]);

  const value: AppStateContextValue = {
    user,
    updateUser,
    preferences,
    updatePreferences,
    properties,
    addProperty,
    updateProperty,
    filteredProperties,
    filters,
    updateFilters,
    resetFilters,
    searchQuery,
    setSearchQuery,
    recentSearches,
    addRecentSearch,
    savedIds,
    toggleSaved,
    compareIds,
    toggleCompare,
    clearCompare,
    roommates,
    toggleConnectRoommate,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    chats,
    sendMessage,
    markThreadRead,
    bookings,
    activeBooking,
    setActiveBooking,
    saveBooking,
    tenants,
    sendRentReminder,
    activeTab,
    setActiveTab,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
};

export const useAppState = () => {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used inside AppStateProvider');
  }
  return ctx;
};
