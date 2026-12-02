import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking } from 'react-native';
import { APP_BUILD_NUMBER, APP_VERSION, getAppPlatform } from '../configs/appVersion';
import { appConfigApi } from '../networking/apiClient';
import { AppUpdateConfig } from '../types';
import { getAppStateSnapshot, patchAppState } from './appStorage';

export const UPDATE_DISMISSAL_STORAGE_KEY = '@rentwise_dismissed_update_v1';
const AUTO_CHECK_THROTTLE_MS = 5 * 60 * 1000;

interface StoredUpdateDismissal {
  latestVersion: string;
  latestBuildNumber: number;
  dismissedAt: number;
}

let inFlightCheck: Promise<AppUpdateConfig | null> | null = null;
let lastCheckTimestamp = 0;

const isUpdateSnoozed = async (config: AppUpdateConfig): Promise<boolean> => {
  if (config.forceUpdate) return false;
  const intervalHours = Number(config.remindIntervalHours ?? 24);
  if (intervalHours <= 0) return false;

  try {
    const raw = await AsyncStorage.getItem(UPDATE_DISMISSAL_STORAGE_KEY);
    if (!raw) return false;
    const saved: StoredUpdateDismissal = JSON.parse(raw);
    if (
      saved.latestVersion !== config.latestVersion ||
      Number(saved.latestBuildNumber) !== Number(config.latestBuildNumber)
    ) {
      return false;
    }
    const elapsedMs = Date.now() - Number(saved.dismissedAt || 0);
    return elapsedMs < intervalHours * 60 * 60 * 1000;
  } catch {
    return false;
  }
};

export interface CheckAppUpdateOptions {
  forceNetwork?: boolean;
  ignoreDismissal?: boolean;
}

/**
 * Queries `/api/app-config/check` (backed by the `app_configs` table) and updates
 * global `appStorage` state so `GlobalAppUpdateModal` displays whenever needed.
 */
export const checkForAppUpdate = async (
  options: CheckAppUpdateOptions = {}
): Promise<AppUpdateConfig | null> => {
  const { forceNetwork = false, ignoreDismissal = false } = options;
  const snap = getAppStateSnapshot();
  const now = Date.now();

  if (
    !forceNetwork &&
    !ignoreDismissal &&
    !snap.appUpdate?.forceUpdate &&
    lastCheckTimestamp > 0 &&
    now - lastCheckTimestamp < AUTO_CHECK_THROTTLE_MS
  ) {
    return snap.appUpdate;
  }

  if (inFlightCheck) {
    return inFlightCheck;
  }

  inFlightCheck = (async () => {
    try {
      const config = await appConfigApi.checkUpdate({
        platform: getAppPlatform(),
        version: APP_VERSION,
        buildNumber: APP_BUILD_NUMBER,
      });
      lastCheckTimestamp = Date.now();

      if (!config?.updateAvailable) {
        patchAppState(
          { appUpdate: config ?? null, isUpdateModalVisible: false },
          false
        );
        return config ?? null;
      }

      const snoozed = ignoreDismissal ? false : await isUpdateSnoozed(config);
      const shouldShow = Boolean(config.forceUpdate) || !snoozed;

      patchAppState(
        {
          appUpdate: config,
          isUpdateModalVisible: shouldShow,
        },
        false
      );
      return config;
    } catch {
      return getAppStateSnapshot().appUpdate;
    } finally {
      inFlightCheck = null;
    }
  })();

  return inFlightCheck;
};

/**
 * Dismisses an optional update popup and snoozes it for `remindIntervalHours`.
 * Has no effect when `forceUpdate` is true.
 */
export const dismissOptionalUpdate = async (): Promise<void> => {
  const current = getAppStateSnapshot().appUpdate;
  if (current?.forceUpdate) {
    return;
  }

  if (current) {
    const record: StoredUpdateDismissal = {
      latestVersion: current.latestVersion,
      latestBuildNumber: current.latestBuildNumber,
      dismissedAt: Date.now(),
    };
    try {
      await AsyncStorage.setItem(UPDATE_DISMISSAL_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // ignore storage write failure
    }
  }

  patchAppState({ isUpdateModalVisible: false }, false);
};

export const showPendingAppUpdateModal = () => {
  const current = getAppStateSnapshot().appUpdate;
  if (current?.updateAvailable) {
    patchAppState({ isUpdateModalVisible: true }, false);
  }
};

export const openUpdateStoreUrl = async (url?: string): Promise<boolean> => {
  const target = String(url || '').trim();
  if (!target) return false;
  try {
    const supported = await Linking.canOpenURL(target);
    if (!supported) return false;
    await Linking.openURL(target);
    return true;
  } catch {
    return false;
  }
};

export const resetAppUpdateCheckThrottleForTests = () => {
  lastCheckTimestamp = 0;
  inFlightCheck = null;
};
