import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import {
  discoverReachableServerUrl,
  getApiBaseUrl,
  initServerUrl,
} from './Api';
import { AppUpdateConfig, PickedMedia } from '../types';

export const ACCESS_TOKEN_KEY = 'access_token';
export const REFRESH_TOKEN_KEY = 'refresh_token';

export type ApiErrorCode =
  | 'OFFLINE'
  | 'TIMEOUT'
  | 'MAINTENANCE'
  | 'UNAUTHORIZED'
  | 'VALIDATION'
  | 'SERVER'
  | 'UNKNOWN';

export class ApiException extends Error {
  code: ApiErrorCode;
  status?: number;

  constructor(message: string, code: ApiErrorCode = 'UNKNOWN', status?: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

type UnauthorizedListener = () => void;

const unauthorizedListeners = new Set<UnauthorizedListener>();

export const subscribeUnauthorized = (fn: UnauthorizedListener) => {
  unauthorizedListeners.add(fn);
  return () => {
    unauthorizedListeners.delete(fn);
  };
};

const emitUnauthorized = () => {
  unauthorizedListeners.forEach(fn => fn());
};

let memoryAccessToken: string | null | undefined = undefined;

export const saveAuthTokens = async (token: string, refreshToken?: string) => {
  memoryAccessToken = token;
  await AsyncStorage.setItem(ACCESS_TOKEN_KEY, token);
  if (refreshToken) {
    await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }
};

export const clearAuthTokens = async () => {
  memoryAccessToken = null;
  await Promise.all([
    AsyncStorage.removeItem(ACCESS_TOKEN_KEY),
    AsyncStorage.removeItem(REFRESH_TOKEN_KEY),
  ]);
};

export const getStoredToken = async () => {
  if (memoryAccessToken !== undefined) {
    return memoryAccessToken;
  }
  memoryAccessToken = await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
  return memoryAccessToken;
};

const http: AxiosInstance = axios.create({
  timeout: 30000,
  headers: {
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    Pragma: 'no-cache',
  },
});

let isRefreshing = false;
let refreshQueue: Array<(token: string | null) => void> = [];

const flushRefreshQueue = (newToken: string | null) => {
  refreshQueue.forEach(cb => cb(newToken));
  refreshQueue = [];
};

http.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  await initServerUrl();
  config.baseURL = getApiBaseUrl();
  config.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
  config.headers.Pragma = 'no-cache';
  const token = await getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const toApiException = (err: unknown): ApiException => {
  if (err instanceof ApiException) return err;
  const axErr = err as AxiosError<any>;
  const status = axErr?.response?.status;
  const serverMsg = axErr?.response?.data?.message;
  const serverCode = axErr?.response?.data?.code;

  if (status === 503 || serverCode === 'MAINTENANCE_MODE') {
    return new ApiException(
      serverMsg || 'RentWise is under scheduled maintenance.',
      'MAINTENANCE',
      503
    );
  }

  if (!axErr?.response) {
    const isTimeout = axErr?.code === 'ECONNABORTED';
    return new ApiException(
      isTimeout
        ? 'Request timed out. Check your connection and retry.'
        : 'Cannot reach RentWise server right now.',
      isTimeout ? 'TIMEOUT' : 'OFFLINE'
    );
  }

  if (status === 401) {
    return new ApiException(serverMsg || 'Session expired. Please sign in.', 'UNAUTHORIZED', 401);
  }
  if (status && status >= 400 && status < 500) {
    return new ApiException(serverMsg || 'Invalid request.', 'VALIDATION', status);
  }
  return new ApiException(serverMsg || 'Server error. Please try again.', 'SERVER', status);
};

http.interceptors.response.use(
  response => response,
  async (error: AxiosError<any>) => {
    const original: any = error.config;
    const status = error.response?.status;

    if (!error.response && original && !original._serverDiscoveryRetried && !original._skipServerDiscovery) {
      original._serverDiscoveryRetried = true;
      const discovered = await discoverReachableServerUrl(true);
      if (discovered) {
        original.baseURL = getApiBaseUrl();
        return http(original);
      }
    }

    if (
      status === 401 &&
      original &&
      !original._retry &&
      !String(original.url || '').includes('/auth/refresh') &&
      !String(original.url || '').includes('/auth/login') &&
      !String(original.url || '').includes('/auth/verify-otp')
    ) {
      original._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push(newToken => {
            if (!newToken) {
              reject(toApiException(error));
              return;
            }
            original.headers.Authorization = `Bearer ${newToken}`;
            resolve(http(original));
          });
        });
      }

      isRefreshing = true;
      try {
        const refreshToken = await AsyncStorage.getItem(REFRESH_TOKEN_KEY);
        if (!refreshToken) {
          throw new Error('No refresh token');
        }
        const refreshRes = await axios.post(`${getApiBaseUrl()}/auth/refresh`, {
          refreshToken,
        });
        const newToken = refreshRes.data?.data?.token;
        const newRefresh = refreshRes.data?.data?.refreshToken;
        if (!newToken) throw new Error('Invalid refresh response');
        await saveAuthTokens(newToken, newRefresh);
        flushRefreshQueue(newToken);
        original.headers.Authorization = `Bearer ${newToken}`;
        return http(original);
      } catch {
        flushRefreshQueue(null);
        await clearAuthTokens();
        emitUnauthorized();
        return Promise.reject(toApiException(error));
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(toApiException(error));
  }
);

const unwrap = async <T = any>(promise: Promise<{ data: { data: T } }>): Promise<T> => {
  try {
    const res = await promise;
    return res.data?.data as T;
  } catch (err) {
    throw toApiException(err);
  }
};

export const authApi = {
  health: () => unwrap<{ status: string; dbMode: string }>(http.get('/health')),
  sendOtp: (phone: string, purpose: 'login' | 'register' = 'login') =>
    unwrap<{ phone: string; expiresInSeconds: number; devOtp?: string }>(
      http.post('/auth/send-otp', { phone, purpose })
    ),
  verifyOtp: (payload: Record<string, any>) =>
    unwrap<{ user: any; token: string; refreshToken: string; isNewUser: boolean }>(
      http.post('/auth/verify-otp', payload)
    ),
  register: (payload: Record<string, any>) =>
    unwrap<{ user: any; token: string; refreshToken: string; otp?: any }>(
      http.post('/auth/register', payload)
    ),
  googleLogin: (payload: Record<string, any> = {}) =>
    unwrap<{ user: any; token: string; refreshToken: string }>(
      http.post('/auth/google', payload)
    ),
  me: () => unwrap<any>(http.get('/auth/me')),
};

export const userApi = {
  getProfile: () => unwrap<any>(http.get('/users/profile')),
  updateProfile: (patch: Record<string, any>) =>
    unwrap<any>(http.put('/users/profile', patch)),
  updatePreferences: (patch: Record<string, any>) =>
    unwrap<any>(http.put('/users/preferences', patch)),
};

export const mediaApi = {
  uploadSingle: async (
    media: PickedMedia,
    folder: 'profile' | 'properties' | 'documents' = 'profile'
  ) => {
    const formData = new FormData();
    formData.append('file', {
      uri: media.uri,
      name: media.name,
      type: media.type || 'image/jpeg',
    } as any);

    return unwrap<{ url: string; relativeUrl: string; filename: string }>(
      http.post(`/media/upload?folder=${folder}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        transformRequest: (data: any) => data,
        timeout: 30000,
      })
    );
  },

  uploadMultiple: async (
    mediaList: PickedMedia[],
    folder: 'properties' | 'documents' = 'properties'
  ) => {
    const formData = new FormData();
    mediaList.forEach(media => {
      formData.append('files', {
        uri: media.uri,
        name: media.name,
        type: media.type || 'image/jpeg',
      } as any);
    });

    return unwrap<{ files: Array<{ url: string; relativeUrl: string }>; urls: string[] }>(
      http.post(`/media/upload-multiple?folder=${folder}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        transformRequest: (data: any) => data,
        timeout: 45000,
      })
    );
  },
};

export const propertyApi = {
  list: (params: Record<string, any> = {}) =>
    unwrap<{ properties: any[]; pagination: any }>(http.get('/properties', { params })),
  mine: () => unwrap<{ properties: any[] }>(http.get('/properties/mine')),
  details: (id: string) => unwrap<any>(http.get(`/properties/${id}`)),
  create: (payload: Record<string, any>) => unwrap<any>(http.post('/properties', payload)),
  update: (id: string, patch: Record<string, any>) =>
    unwrap<any>(http.put(`/properties/${id}`, patch)),
  remove: (id: string) => unwrap<any>(http.delete(`/properties/${id}`)),
  addReview: (id: string, payload: { rating: number; comment: string }) =>
    unwrap<any>(http.post(`/properties/${id}/reviews`, payload)),
};

export const bookmarkApi = {
  list: () =>
    unwrap<{ savedIds: string[]; compareIds: string[] }>(http.get('/bookmarks')),
  toggleSaved: (propertyId: string) =>
    unwrap<{ savedIds: string[]; isSaved: boolean }>(
      http.post('/bookmarks/toggle', { propertyId })
    ),
  toggleCompare: (propertyId: string) =>
    unwrap<{ compareIds: string[] }>(
      http.post('/bookmarks/compare/toggle', { propertyId })
    ),
  clearCompare: () =>
    unwrap<{ compareIds: string[] }>(http.delete('/bookmarks/compare')),
};

export const bookingApi = {
  list: () => unwrap<{ bookings: any[] }>(http.get('/bookings')),
  create: (payload: Record<string, any>) => unwrap<any>(http.post('/bookings', payload)),
  pay: (payload: Record<string, any>) => unwrap<any>(http.post('/bookings/pay', payload)),
  signAgreement: (payload: Record<string, any>) =>
    unwrap<any>(http.post('/bookings/sign-agreement', payload)),
  getAgreement: (bookingId: string) =>
    unwrap<any>(http.get(`/bookings/${bookingId}/agreement`)),
};

export interface ChatInboxSummary {
  totalThreads: number;
  unreadThreadsCount: number;
  totalUnreadMessages: number;
  landlordsCount: number;
  roommatesCount: number;
}

export const chatApi = {
  list: (params: { filter?: 'all' | 'unread' | 'landlords' | 'roommates'; q?: string } = {}) =>
    unwrap<{ chats: any[]; summary?: ChatInboxSummary }>(http.get('/chats', { params })),
  unreadCount: () => unwrap<ChatInboxSummary>(http.get('/chats/unread-count')),
  getThread: (threadId: string) => unwrap<any>(http.get(`/chats/${threadId}`)),
  start: (payload: Record<string, any>) => unwrap<any>(http.post('/chats/start', payload)),
  sendMessage: (threadId: string, text: string) =>
    unwrap<{ thread: any; message: any }>(http.post(`/chats/${threadId}/messages`, { text })),
  markRead: (threadId: string) => unwrap<any>(http.post(`/chats/${threadId}/read`)),
  markAllRead: () => unwrap<ChatInboxSummary>(http.post('/chats/read-all')),
  togglePin: (threadId: string) => unwrap<any>(http.patch(`/chats/${threadId}/pin`)),
  toggleArchive: (threadId: string) => unwrap<any>(http.patch(`/chats/${threadId}/archive`)),
  remove: (threadId: string) => unwrap<{ id: string; deleted: boolean }>(http.delete(`/chats/${threadId}`)),
  report: (threadId: string) => unwrap<any>(http.post(`/chats/${threadId}/report`)),
};

export const roommateApi = {
  list: (minMatch = 0) =>
    unwrap<{ roommates: any[] }>(http.get('/roommates', { params: { minMatch } })),
  connect: (id: string) => unwrap<any>(http.post(`/roommates/${id}/connect`)),
};

export const notificationApi = {
  list: () => unwrap<{ notifications: any[] }>(http.get('/notifications')),
  markRead: (id: string) => unwrap<any>(http.post(`/notifications/${id}/read`)),
  markAllRead: () => unwrap<any>(http.post('/notifications/read-all')),
};

export const tenantApi = {
  list: () => unwrap<{ tenants: any[] }>(http.get('/tenants')),
  remind: (id: string) => unwrap<any>(http.post(`/tenants/${id}/remind`)),
  flag: (id: string, reason?: string) =>
    unwrap<any>(http.post(`/tenants/${id}/flag`, { reason })),
};

export const appConfigApi = {
  checkUpdate: (params: {
    platform: 'android' | 'ios';
    version: string;
    buildNumber: number;
  }) => unwrap<AppUpdateConfig>(http.get('/app-config/check', { params })),
};
