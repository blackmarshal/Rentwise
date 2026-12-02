import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import {
  GUEST_USER,
  INITIAL_FILTERS,
  INITIAL_PREFERENCES,
  INITIAL_PROPERTIES,
  INITIAL_ROOMMATES,
} from '../data/mockData';
import {
  authApi,
  bookmarkApi,
  bookingApi,
  chatApi,
  clearAuthTokens,
  getStoredToken,
  notificationApi,
  propertyApi,
  roommateApi,
  saveAuthTokens,
  subscribeUnauthorized,
  tenantApi,
} from '../networking/apiClient';
import { resetToLoginIfAuthenticatedRoute } from '../navigations/navigationRef';
import { logoutUser, userData } from '../redux/actions/userActions';
import { store } from '../redux/store';
import {
  AppUpdateConfig,
  BookingRecord,
  ChatThread,
  FilterState,
  MainTabKey,
  NetworkStatus,
  NotificationItem,
  OnboardingPreferences,
  Property,
  RoommateProfile,
  TenantRecord,
  UserProfile,
} from '../types';

export const IS_USER_LOGGED_IN_KEY = 'isUserLoggedIn';
export const USER_DATA_KEY = 'user_data';
const CACHE_KEY = '@rentwise_app_cache_v1';

export interface AppCacheState {
  networkStatus: NetworkStatus;
  isBootstrapping: boolean;
  isSyncing: boolean;
  isAuthenticated: boolean;
  lastError: string | null;
  user: UserProfile;
  preferences: OnboardingPreferences;
  properties: Property[];
  filters: FilterState;
  searchQuery: string;
  recentSearches: string[];
  savedIds: string[];
  compareIds: string[];
  roommates: RoommateProfile[];
  notifications: NotificationItem[];
  chats: ChatThread[];
  bookings: BookingRecord[];
  activeBooking: BookingRecord | null;
  tenants: TenantRecord[];
  activeTab: MainTabKey;
  appUpdate: AppUpdateConfig | null;
  isUpdateModalVisible: boolean;
}

const createLoggedOutStatePatch = (): Partial<AppCacheState> => ({
  isAuthenticated: false,
  isSyncing: false,
  lastError: null,
  user: GUEST_USER,
  preferences: INITIAL_PREFERENCES,
  filters: INITIAL_FILTERS,
  searchQuery: '',
  recentSearches: [],
  savedIds: [],
  compareIds: [],
  roommates: INITIAL_ROOMMATES,
  notifications: [],
  chats: [],
  bookings: [],
  activeBooking: null,
  tenants: [],
  activeTab: 'Home',
});

const state: AppCacheState = {
  networkStatus: 'online',
  isBootstrapping: true,
  isSyncing: false,
  isAuthenticated: false,
  lastError: null,
  user: GUEST_USER,
  preferences: INITIAL_PREFERENCES,
  properties: INITIAL_PROPERTIES,
  filters: INITIAL_FILTERS,
  searchQuery: '',
  recentSearches: [],
  savedIds: [],
  compareIds: [],
  roommates: INITIAL_ROOMMATES,
  notifications: [],
  chats: [],
  bookings: [],
  activeBooking: null,
  tenants: [],
  activeTab: 'Home',
  appUpdate: null,
  isUpdateModalVisible: false,
};

type Listener = (snapshot: AppCacheState) => void;
const listeners = new Set<Listener>();
let initialized = false;
let initPromise: Promise<void> | null = null;
let prevOnline: boolean | null = null;
let isClearingSession = false;

const notify = () => {
  const snapshot = { ...state };
  listeners.forEach(fn => fn(snapshot));
};

export const getAppStateSnapshot = (): AppCacheState => ({ ...state });

export const subscribeAppState = (fn: Listener) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

let persistTimer: ReturnType<typeof setTimeout> | null = null;

const cancelPendingCachePersist = () => {
  if (persistTimer) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }
};

const persistUserDataNow = async (user: UserProfile) => {
  try {
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
  } catch {
    // ignore storage write failure
  }
};

const persistCacheNow = async () => {
  if (!state.isAuthenticated) return;
  try {
    await AsyncStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        user: state.user,
        preferences: state.preferences,
        properties: state.properties,
        savedIds: state.savedIds,
        compareIds: state.compareIds,
        recentSearches: state.recentSearches,
        roommates: state.roommates,
        notifications: state.notifications,
        chats: state.chats,
        bookings: state.bookings,
        tenants: state.tenants,
      })
    );
  } catch {
    // ignore cache write failure
  }
};

const persistCache = () => {
  if (!state.isAuthenticated) return;
  cancelPendingCachePersist();
  persistTimer = setTimeout(() => {
    persistTimer = null;
    persistCacheNow();
  }, 800);
};

export const patchAppState = (patch: Partial<AppCacheState>, persist = true) => {
  Object.assign(state, patch);
  if (patch.user && state.isAuthenticated) {
    store.dispatch(userData(state.user));
    if (persist) {
      persistUserDataNow(state.user).catch(() => {});
    }
  }
  notify();
  if (persist && state.isAuthenticated) {
    persistCache();
  }
};

export const setActiveMainTab = (tab: MainTabKey) => {
  patchAppState({ activeTab: tab }, false);
};

export const clearLastError = () => {
  patchAppState({ lastError: null }, false);
};

export const mapServerUser = (raw: any, fallback: UserProfile = GUEST_USER): UserProfile => {
  if (!raw) return fallback;
  const roleLabel: 'Tenant' | 'Owner' =
    raw.role === 'owner' || raw.landlordMode || raw.roleLabel === 'Owner' ? 'Owner' : 'Tenant';
  return {
    ...fallback,
    id: raw.id || raw._id || fallback.id,
    name: raw.name ?? fallback.name,
    phone: raw.phone ?? fallback.phone,
    email: raw.email ?? fallback.email,
    age: String(raw.age ?? fallback.age ?? '24'),
    gender: raw.gender ?? fallback.gender,
    role: roleLabel,
    city: raw.city ?? fallback.city,
    profession: raw.profession ?? fallback.profession,
    bio: raw.bio ?? fallback.bio,
    profilePhoto: raw.profilePhoto ?? fallback.profilePhoto ?? '',
    verified: raw.verified ?? fallback.verified ?? true,
    reputationScore: raw.reputationScore ?? fallback.reputationScore,
    roommateVisible: raw.roommateVisible ?? fallback.roommateVisible,
    roommateVerifiedOnly: raw.roommateVerifiedOnly ?? fallback.roommateVerifiedOnly,
    landlordMode: raw.landlordMode ?? roleLabel === 'Owner',
    language: raw.language === 'Hindi' ? 'Hindi' : 'English',
    notificationsEnabled: {
      ...fallback.notificationsEnabled,
      ...(raw.notificationsEnabled || {}),
    },
  };
};

let lastFilterProps: Property[] | null = null;
let lastFilterObj: FilterState | null = null;
let lastSearchQuery = '';
let lastFilteredResult: Property[] = [];

export const filterPropertyList = (
  properties: Property[],
  filters: FilterState,
  searchQuery: string
): Property[] => {
  if (
    properties === lastFilterProps &&
    filters === lastFilterObj &&
    searchQuery === lastSearchQuery
  ) {
    return lastFilteredResult;
  }

  const next = properties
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

  lastFilterProps = properties;
  lastFilterObj = filters;
  lastSearchQuery = searchQuery;
  lastFilteredResult = next;
  return next;
};

export const syncPublicProperties = async () => {
  try {
    const data = await propertyApi.list({ limit: 100 });
    if (Array.isArray(data?.properties) && data.properties.length > 0) {
      patchAppState({ properties: data.properties }, false);
    }
  } catch (err: any) {
    patchAppState({ lastError: err?.message || 'Unable to load properties' }, false);
  }
};

export const establishAuthenticatedSession = async ({
  user,
  token,
  refreshToken,
}: {
  user: any;
  token: string;
  refreshToken?: string;
}): Promise<UserProfile> => {
  cancelPendingCachePersist();
  await saveAuthTokens(token, refreshToken);

  const resolvedUser = mapServerUser(user, GUEST_USER);

  await Promise.all([
    AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(resolvedUser)),
    AsyncStorage.setItem(IS_USER_LOGGED_IN_KEY, 'true'),
  ]);

  store.dispatch(userData(resolvedUser));

  patchAppState({
    isAuthenticated: true,
    user: resolvedUser,
    lastError: null,
    activeTab: 'Home',
  });

  await syncAllServerData();
  return getAppStateSnapshot().user;
};

export const clearAuthenticatedSession = async (
  options: { redirectToLogin?: boolean } = {}
): Promise<void> => {
  if (isClearingSession) return;
  isClearingSession = true;
  try {
    cancelPendingCachePersist();
    await clearAuthTokens();
    await Promise.all([
      AsyncStorage.removeItem(IS_USER_LOGGED_IN_KEY),
      AsyncStorage.removeItem(USER_DATA_KEY),
      AsyncStorage.removeItem(CACHE_KEY),
    ]);
    store.dispatch(logoutUser());
    patchAppState(createLoggedOutStatePatch(), false);

    if (options.redirectToLogin) {
      resetToLoginIfAuthenticatedRoute();
    }
  } finally {
    isClearingSession = false;
  }
};

export const syncAllServerData = async () => {
  const token = await getStoredToken();
  if (!token) {
    patchAppState({ isAuthenticated: false }, false);
    await syncPublicProperties();
    return;
  }

  patchAppState({ isSyncing: true }, false);
  try {
    const [me, propRes, bmRes, rmRes, notifRes, chatRes, bookRes, tenRes] =
      await Promise.allSettled([
        authApi.me(),
        propertyApi.list({ limit: 100 }),
        bookmarkApi.list(),
        roommateApi.list(),
        notificationApi.list(),
        chatApi.list(),
        bookingApi.list(),
        tenantApi.list(),
      ]);

    // If an unauthorized event already cleared the session while requests were in flight, skip patching
    if (!(await getStoredToken())) {
      return;
    }

    const patch: Partial<AppCacheState> = {};

    if (me.status === 'rejected') {
      const code = me.reason?.code;
      if (code === 'MAINTENANCE') {
        patch.networkStatus = 'maintenance';
        patch.lastError = me.reason?.message || 'RentWise is under scheduled maintenance.';
      } else if (code === 'OFFLINE' || code === 'TIMEOUT') {
        patch.lastError = me.reason?.message || 'Cannot reach RentWise server right now.';
      }
    }
    if (me.status === 'fulfilled' && me.value) {
      patch.networkStatus = 'online';
      patch.isAuthenticated = true;
      patch.user = mapServerUser(me.value, state.user);
      if (me.value.preferences) {
        patch.preferences = { ...state.preferences, ...me.value.preferences };
      }
      if (Array.isArray(me.value.recentSearches)) {
        patch.recentSearches = me.value.recentSearches;
      }
    }
    if (propRes.status === 'fulfilled' && propRes.value?.properties?.length) {
      patch.properties = propRes.value.properties;
    }
    if (bmRes.status === 'fulfilled' && bmRes.value) {
      if (Array.isArray(bmRes.value.savedIds)) patch.savedIds = bmRes.value.savedIds;
      if (Array.isArray(bmRes.value.compareIds)) patch.compareIds = bmRes.value.compareIds;
    }
    if (rmRes.status === 'fulfilled' && Array.isArray(rmRes.value?.roommates)) {
      patch.roommates = rmRes.value.roommates;
    }
    if (notifRes.status === 'fulfilled' && Array.isArray(notifRes.value?.notifications)) {
      patch.notifications = notifRes.value.notifications;
    }
    if (chatRes.status === 'fulfilled' && Array.isArray(chatRes.value?.chats)) {
      patch.chats = chatRes.value.chats;
    }
    if (bookRes.status === 'fulfilled' && Array.isArray(bookRes.value?.bookings)) {
      patch.bookings = bookRes.value.bookings;
    }
    if (tenRes.status === 'fulfilled' && Array.isArray(tenRes.value?.tenants)) {
      patch.tenants = tenRes.value.tenants;
    }

    patchAppState(patch);
  } finally {
    patchAppState({ isSyncing: false }, false);
  }
};

export const retryServerConnection = async (): Promise<boolean> => {
  try {
    const net = await NetInfo.fetch();
    const online = Boolean(net.isConnected) && net.isInternetReachable !== false;
    if (!online) {
      patchAppState(
        {
          networkStatus: 'offline',
          lastError: 'No active internet connection detected.',
        },
        false
      );
      return false;
    }
    await authApi.health();
    patchAppState({ networkStatus: 'online', lastError: null }, false);
    await syncAllServerData();
    return true;
  } catch (err: any) {
    const patch: Partial<AppCacheState> = {
      lastError: err?.message || 'Unable to sync right now.',
    };
    if (err?.code === 'MAINTENANCE') {
      patch.networkStatus = 'maintenance';
    } else if (err?.code === 'OFFLINE' || err?.code === 'TIMEOUT') {
      patch.networkStatus = 'offline';
    }
    patchAppState(patch, false);
    return false;
  }
};

const restoreCachedStateForLoggedInUser = async () => {
  try {
    const cachedRaw = await AsyncStorage.getItem(CACHE_KEY);
    if (!cachedRaw) return;
    const cached = JSON.parse(cachedRaw);
    const restored: Partial<AppCacheState> = {};
    if (cached.user) restored.user = mapServerUser(cached.user, GUEST_USER);
    if (cached.preferences) restored.preferences = cached.preferences;
    if (Array.isArray(cached.properties) && cached.properties.length) {
      restored.properties = cached.properties;
    }
    if (Array.isArray(cached.savedIds)) restored.savedIds = cached.savedIds;
    if (Array.isArray(cached.compareIds)) restored.compareIds = cached.compareIds;
    if (Array.isArray(cached.recentSearches)) restored.recentSearches = cached.recentSearches;
    if (Array.isArray(cached.roommates)) restored.roommates = cached.roommates;
    if (Array.isArray(cached.notifications)) restored.notifications = cached.notifications;
    if (Array.isArray(cached.chats)) restored.chats = cached.chats;
    if (Array.isArray(cached.bookings)) restored.bookings = cached.bookings;
    if (Array.isArray(cached.tenants)) restored.tenants = cached.tenants;
    patchAppState(restored, false);
  } catch {
    // ignore invalid cache
  }
};

/**
 * Checks AsyncStorage for an active logged-in session (`isUserLoggedIn` + `user_data` + token),
 * hydrates Redux and appStorage, and triggers background sync.
 */
export const checkStoredLoginSession = async (): Promise<boolean> => {
  try {
    const [isUserLoggedIn, tempUserData, token] = await Promise.all([
      AsyncStorage.getItem(IS_USER_LOGGED_IN_KEY),
      AsyncStorage.getItem(USER_DATA_KEY),
      getStoredToken(),
    ]);

    if (isUserLoggedIn === 'true' && tempUserData && token) {
      const parsed = JSON.parse(tempUserData);
      if (parsed && typeof parsed === 'object') {
        await restoreCachedStateForLoggedInUser();
        const restoredUser = mapServerUser(parsed, GUEST_USER);
        store.dispatch(userData(restoredUser));
        patchAppState({ isAuthenticated: true, user: restoredUser }, false);
        syncAllServerData().catch(() => {});
        return true;
      }
    }

    // Upgrade legacy token-only sessions that predate isUserLoggedIn/user_data keys
    if (isUserLoggedIn === null && token) {
      await restoreCachedStateForLoggedInUser();
      await syncAllServerData();
      if (state.isAuthenticated) {
        await Promise.all([
          AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(state.user)),
          AsyncStorage.setItem(IS_USER_LOGGED_IN_KEY, 'true'),
        ]);
        store.dispatch(userData(state.user));
        return true;
      }
    }

    // Incomplete or logged-out session: ensure storage and Redux are clean
    if (isUserLoggedIn || tempUserData) {
      await Promise.all([
        AsyncStorage.removeItem(IS_USER_LOGGED_IN_KEY),
        AsyncStorage.removeItem(USER_DATA_KEY),
      ]);
    }
    store.dispatch(logoutUser());
    patchAppState(createLoggedOutStatePatch(), false);
    syncPublicProperties().catch(() => {});
    return false;
  } catch {
    store.dispatch(logoutUser());
    patchAppState(createLoggedOutStatePatch(), false);
    return false;
  }
};

export const bootstrapAppStorage = async (): Promise<AppCacheState> => {
  if (initPromise) {
    await initPromise;
    return getAppStateSnapshot();
  }
  if (initialized) {
    return getAppStateSnapshot();
  }

  initPromise = (async () => {
    const deriveStatus = (net: NetInfoState): NetworkStatus => {
      const isOnline = Boolean(net.isConnected) && net.isInternetReachable !== false;
      return isOnline ? 'online' : 'offline';
    };

    NetInfo.addEventListener(net => {
      const nextStatus = deriveStatus(net);
      const isOnlineNow = nextStatus === 'online';
      patchAppState({ networkStatus: nextStatus }, false);
      if (prevOnline === false && isOnlineNow) {
        syncAllServerData();
      }
      prevOnline = isOnlineNow;
    });

    subscribeUnauthorized(() => {
      clearAuthenticatedSession({ redirectToLogin: true }).catch(() => {});
    });

    try {
      const initialNet = await NetInfo.fetch();
      const initialStatus = deriveStatus(initialNet);
      prevOnline = initialStatus === 'online';
      patchAppState({ networkStatus: initialStatus }, false);
    } catch {
      // keep default online
    }

    await checkStoredLoginSession();
    initialized = true;
    patchAppState({ isBootstrapping: false }, false);
  })();

  await initPromise;
  return getAppStateSnapshot();
};
