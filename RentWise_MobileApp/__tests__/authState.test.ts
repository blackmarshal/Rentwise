const mockStorage = new Map<string, string>();

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn((key: string) => Promise.resolve(mockStorage.get(key) ?? null)),
    setItem: jest.fn((key: string, value: string) => {
      mockStorage.set(key, value);
      return Promise.resolve();
    }),
    removeItem: jest.fn((key: string) => {
      mockStorage.delete(key);
      return Promise.resolve();
    }),
  },
}));

jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: {
    addEventListener: jest.fn(() => jest.fn()),
    fetch: jest.fn(() =>
      Promise.resolve({ isConnected: true, isInternetReachable: true })
    ),
  },
}));

const mockResetToLogin = jest.fn();
jest.mock('../src/navigations/navigationRef', () => ({
  resetToLoginIfAuthenticatedRoute: () => mockResetToLogin(),
  resetRootNavigation: jest.fn(),
  navigationRef: { isReady: () => true },
}));

const mockAuthMe = jest.fn();
const mockPropertyList = jest.fn();
const mockBookmarkList = jest.fn();
const mockRoommateList = jest.fn();
const mockNotificationList = jest.fn();
const mockChatList = jest.fn();
const mockBookingList = jest.fn();
const mockTenantList = jest.fn();

let mockMemoryToken: string | null = null;
const mockUnauthorizedCallbacks = new Set<() => void>();

jest.mock('../src/networking/apiClient', () => ({
  ACCESS_TOKEN_KEY: 'access_token',
  REFRESH_TOKEN_KEY: 'refresh_token',
  saveAuthTokens: jest.fn(async (token: string, refreshToken?: string) => {
    mockMemoryToken = token;
    mockStorage.set('access_token', token);
    if (refreshToken) {
      mockStorage.set('refresh_token', refreshToken);
    }
  }),
  clearAuthTokens: jest.fn(async () => {
    mockMemoryToken = null;
    mockStorage.delete('access_token');
    mockStorage.delete('refresh_token');
  }),
  getStoredToken: jest.fn(async () => {
    if (mockMemoryToken !== null) return mockMemoryToken;
    return mockStorage.get('access_token') ?? null;
  }),
  subscribeUnauthorized: jest.fn((fn: () => void) => {
    mockUnauthorizedCallbacks.add(fn);
    return () => mockUnauthorizedCallbacks.delete(fn);
  }),
  authApi: {
    me: () => mockAuthMe(),
    health: jest.fn(() => Promise.resolve({ status: 'ok', dbMode: 'memory' })),
    verifyOtp: jest.fn(),
    googleLogin: jest.fn(),
    register: jest.fn(),
    sendOtp: jest.fn(),
  },
  propertyApi: { list: () => mockPropertyList() },
  bookmarkApi: { list: () => mockBookmarkList() },
  roommateApi: { list: () => mockRoommateList() },
  notificationApi: { list: () => mockNotificationList() },
  chatApi: { list: () => mockChatList() },
  bookingApi: { list: () => mockBookingList() },
  tenantApi: { list: () => mockTenantList() },
}));

import { GUEST_USER } from '../src/data/mockData';
import { store } from '../src/redux/store';
import {
  IS_USER_LOGGED_IN_KEY,
  USER_DATA_KEY,
  checkStoredLoginSession,
  clearAuthenticatedSession,
  establishAuthenticatedSession,
  getAppStateSnapshot,
} from '../src/services/appStorage';

describe('Authentication & App Session State', () => {
  beforeEach(async () => {
    mockStorage.clear();
    mockMemoryToken = null;
    mockResetToLogin.mockClear();
    mockAuthMe.mockReset();
    mockPropertyList.mockResolvedValue({ properties: [] });
    mockBookmarkList.mockResolvedValue({ savedIds: ['prop-1'], compareIds: [] });
    mockRoommateList.mockResolvedValue({ roommates: [] });
    mockNotificationList.mockResolvedValue({ notifications: [] });
    mockChatList.mockResolvedValue({ chats: [] });
    mockBookingList.mockResolvedValue({ bookings: [] });
    mockTenantList.mockResolvedValue({ tenants: [] });
    await clearAuthenticatedSession();
  });

  it('persists user_data, isUserLoggedIn, tokens, Redux userData, and appStorage on login', async () => {
    const serverUser = {
      id: 'u-101',
      name: 'Riya Sharma',
      phone: '9876501234',
      email: 'riya@rentwise.in',
      role: 'tenant',
      city: 'Pune',
      profession: 'Product Designer',
    };
    mockAuthMe.mockResolvedValue(serverUser);

    const resolved = await establishAuthenticatedSession({
      user: serverUser,
      token: 'jwt-access-1',
      refreshToken: 'jwt-refresh-1',
    });

    expect(resolved.id).toBe('u-101');
    expect(resolved.name).toBe('Riya Sharma');
    expect(mockStorage.get(IS_USER_LOGGED_IN_KEY)).toBe('true');
    expect(mockStorage.get('access_token')).toBe('jwt-access-1');
    expect(mockStorage.get('refresh_token')).toBe('jwt-refresh-1');

    const storedUser = JSON.parse(mockStorage.get(USER_DATA_KEY) || '{}');
    expect(storedUser.id).toBe('u-101');
    expect(storedUser.name).toBe('Riya Sharma');

    const reduxState = store.getState().userData;
    expect(reduxState.isUserLoggedIn).toBe(true);
    expect(reduxState.user?.id).toBe('u-101');

    const appState = getAppStateSnapshot();
    expect(appState.isAuthenticated).toBe(true);
    expect(appState.user.name).toBe('Riya Sharma');
    expect(appState.savedIds).toEqual(['prop-1']);
  });

  it('restores Redux and appStorage session in checkStoredLoginSession even if server sync fails offline', async () => {
    const cachedUser = {
      ...GUEST_USER,
      id: 'u-202',
      name: 'Kabir Verma',
      phone: '9123456789',
      email: 'kabir@rentwise.in',
    };
    mockStorage.set(IS_USER_LOGGED_IN_KEY, 'true');
    mockStorage.set(USER_DATA_KEY, JSON.stringify(cachedUser));
    mockStorage.set('access_token', 'jwt-offline-token');
    mockMemoryToken = 'jwt-offline-token';
    mockAuthMe.mockRejectedValue({ code: 'OFFLINE', message: 'Offline' });

    const loggedIn = await checkStoredLoginSession();

    expect(loggedIn).toBe(true);
    expect(store.getState().userData.isUserLoggedIn).toBe(true);
    expect(store.getState().userData.user?.name).toBe('Kabir Verma');
    expect(getAppStateSnapshot().isAuthenticated).toBe(true);
    expect(getAppStateSnapshot().user.name).toBe('Kabir Verma');
  });

  it('returns false and keeps Redux/appStorage logged out when isUserLoggedIn is missing', async () => {
    const loggedIn = await checkStoredLoginSession();

    expect(loggedIn).toBe(false);
    expect(store.getState().userData.isUserLoggedIn).toBe(false);
    expect(store.getState().userData.user).toBeNull();
    expect(getAppStateSnapshot().isAuthenticated).toBe(false);
    expect(getAppStateSnapshot().user.id).toBe('user-demo-1');
  });

  it('clears AsyncStorage keys, tokens, Redux userData, and user-scoped appStorage state on logout', async () => {
    mockAuthMe.mockResolvedValue({
      id: 'u-303',
      name: 'Meera Joshi',
      phone: '9988776655',
      email: 'meera@rentwise.in',
      role: 'owner',
    });

    await establishAuthenticatedSession({
      user: {
        id: 'u-303',
        name: 'Meera Joshi',
        phone: '9988776655',
        email: 'meera@rentwise.in',
        role: 'owner',
      },
      token: 'jwt-access-3',
      refreshToken: 'jwt-refresh-3',
    });

    await clearAuthenticatedSession({ redirectToLogin: true });

    expect(mockStorage.get(IS_USER_LOGGED_IN_KEY)).toBeUndefined();
    expect(mockStorage.get(USER_DATA_KEY)).toBeUndefined();
    expect(mockStorage.get('access_token')).toBeUndefined();
    expect(mockStorage.get('refresh_token')).toBeUndefined();
    expect(mockStorage.get('@rentwise_app_cache_v1')).toBeUndefined();

    expect(store.getState().userData.isUserLoggedIn).toBe(false);
    expect(store.getState().userData.user).toBeNull();

    const appState = getAppStateSnapshot();
    expect(appState.isAuthenticated).toBe(false);
    expect(appState.user.id).toBe('user-demo-1');
    expect(appState.user.phone).toBe('');
    expect(appState.savedIds).toEqual([]);
    expect(appState.bookings).toEqual([]);
    expect(appState.chats).toEqual([]);
    expect(mockResetToLogin).toHaveBeenCalledTimes(1);
  });
});
