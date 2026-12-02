import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules, Platform } from 'react-native';
import { DEV_LAN_HOSTS } from './devHostConfig';
import { APP_ENV, ENV_API_URL } from './envConfig';

export const SERVER_URL_STORAGE_KEY = `@rentwise_server_url_${APP_ENV}`;

export const PRODUCTION_SERVER_URL = 'https://rentwise-backend-aem4.onrender.com';

export const DEFAULT_SERVER_URL =
  APP_ENV === 'production'
    ? ENV_API_URL || PRODUCTION_SERVER_URL
    : Platform.OS === 'android'
    ? ENV_API_URL || 'http://10.0.2.2:5000'
    : 'http://localhost:5000';

let activeServerUrl = DEFAULT_SERVER_URL;
let initPromise: Promise<string> | null = null;
let discoveryPromise: Promise<string | null> | null = null;
let verifiedServerUrl: string | null = null;

const normalizeServerUrl = (raw: string) =>
  raw.trim().replace(/\/+$/, '').replace(/\/api$/, '');

const getMetroServerCandidate = (): string | null => {
  try {
    const scriptURL: string | undefined = NativeModules?.SourceCode?.scriptURL;
    if (!scriptURL) return null;
    const match = scriptURL.match(/^https?:\/\/([^:/?#]+)/i);
    const host = match?.[1];
    if (!host) return null;
    return `http://${host}:5000`;
  } catch {
    return null;
  }
};

export const getCandidateServerUrls = async (): Promise<string[]> => {
  const candidates: string[] = [];
  try {
    const saved = await AsyncStorage.getItem(SERVER_URL_STORAGE_KEY);
    if (saved && saved.trim()) {
      candidates.push(normalizeServerUrl(saved));
    }
  } catch {
    // ignore storage read error
  }

  if (APP_ENV === 'production') {
    candidates.push(ENV_API_URL || PRODUCTION_SERVER_URL);
    return Array.from(new Set(candidates.map(normalizeServerUrl).filter(Boolean)));
  }

  const metroCandidate = getMetroServerCandidate();
  if (metroCandidate) {
    candidates.push(metroCandidate);
  }

  const lanCandidates = DEV_LAN_HOSTS.map(host => `http://${host}:5000`);

  if (Platform.OS === 'android') {
    // Prefer localhost/127.0.0.1 (adb reverse), then dev machine LAN IP (Wi-Fi), then emulator 10.0.2.2
    candidates.push(
      'http://127.0.0.1:5000',
      'http://localhost:5000',
      ...lanCandidates,
      ENV_API_URL || 'http://10.0.2.2:5000',
      'http://10.0.2.2:5000'
    );
  } else {
    candidates.push(
      'http://localhost:5000',
      'http://127.0.0.1:5000',
      ...lanCandidates
    );
  }

  return Array.from(new Set(candidates.map(normalizeServerUrl).filter(Boolean)));
};

export const probeServerHealth = async (
  rootUrl: string,
  timeoutMs?: number,
  externalSignal?: AbortSignal
): Promise<boolean> => {
  const clean = normalizeServerUrl(rootUrl);
  const effectiveTimeout = timeoutMs ?? (clean.startsWith('https://') ? 15000 : 1500);
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const onExternalAbort = () => controller?.abort();
  if (externalSignal && controller) {
    if (externalSignal.aborted) return false;
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }
  const timer = controller ? setTimeout(() => controller.abort(), effectiveTimeout) : null;
  try {
    const res = await fetch(`${clean}/api/health`, {
      method: 'GET',
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
      },
      signal: controller?.signal,
    });
    // 200 (ok) or 503 (maintenance mode) both confirm the RentWise backend is reachable
    return res.status === 200 || res.status === 503;
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
    if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
  }
};

export const discoverReachableServerUrl = async (
  force = false
): Promise<string | null> => {
  if (!force && verifiedServerUrl) {
    return verifiedServerUrl;
  }
  if (discoveryPromise) {
    return discoveryPromise;
  }

  discoveryPromise = (async () => {
    const candidates = await getCandidateServerUrls();
    const raceController = typeof AbortController !== 'undefined' ? new AbortController() : null;

    // Resolve immediately on the first reachable server instead of waiting for dead LAN IPs to time out
    try {
      const winner = await new Promise<string>((resolve, reject) => {
        let pending = candidates.length;
        if (pending === 0) {
          reject(new Error('No server candidates'));
          return;
        }
        let settled = false;
        candidates.forEach(url => {
          probeServerHealth(url, undefined, raceController?.signal).then(ok => {
            pending -= 1;
            if (!settled && ok) {
              settled = true;
              raceController?.abort();
              resolve(url);
              return;
            }
            if (!settled && pending === 0) {
              reject(new Error('No reachable server'));
            }
          });
        });
      });

      activeServerUrl = winner;
      verifiedServerUrl = winner;
      return winner;
    } catch {
      return null;
    }
  })().finally(() => {
    discoveryPromise = null;
  });

  return discoveryPromise;
};

export const initServerUrl = async (): Promise<string> => {
  if (verifiedServerUrl) {
    return verifiedServerUrl;
  }
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    try {
      const saved = await AsyncStorage.getItem(SERVER_URL_STORAGE_KEY);
      if (saved && saved.trim()) {
        activeServerUrl = normalizeServerUrl(saved);
      } else {
        const metroCandidate = getMetroServerCandidate();
        if (metroCandidate) {
          activeServerUrl = metroCandidate;
        }
      }
    } catch {
      // keep default
    }

    const discovered = await discoverReachableServerUrl(false);
    return discovered || activeServerUrl;
  })().finally(() => {
    initPromise = null;
  });

  return initPromise;
};

export const setCustomServerUrl = async (url: string): Promise<string> => {
  const clean = url.trim() ? normalizeServerUrl(url) : DEFAULT_SERVER_URL;
  activeServerUrl = clean;
  verifiedServerUrl = null;
  try {
    if (url.trim()) {
      await AsyncStorage.setItem(SERVER_URL_STORAGE_KEY, clean);
    } else {
      await AsyncStorage.removeItem(SERVER_URL_STORAGE_KEY);
    }
  } catch {
    // ignore storage failure
  }
  return activeServerUrl;
};

export const markServerReachable = (url: string) => {
  const clean = normalizeServerUrl(url);
  activeServerUrl = clean;
  verifiedServerUrl = clean;
};

export const getServerRootUrl = () => activeServerUrl;

export const getApiBaseUrl = () => `${activeServerUrl}/api`;

/**
 * Rewrites relative `/uploads/...` or localhost URLs to the currently active
 * backend root URL so uploaded images render reliably on emulators & devices.
 */
export const resolveMediaUrl = (uri?: string): string => {
  if (!uri) return '';
  if (uri.startsWith('/uploads/')) {
    return `${activeServerUrl}${uri}`;
  }
  if (uri.startsWith('http://localhost:') || uri.startsWith('http://127.0.0.1:')) {
    const idx = uri.indexOf('/uploads/');
    if (idx !== -1) {
      return `${activeServerUrl}${uri.slice(idx)}`;
    }
  }
  return uri;
};

// Backwards-compatible named exports
export const baseApi = `${DEFAULT_SERVER_URL}/api/`;
export const baseApiUploads = `${DEFAULT_SERVER_URL}/`;
export const getProjectById = 'UserWiseProjectListing';
