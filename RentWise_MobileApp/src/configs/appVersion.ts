import { Platform } from 'react-native';

/**
 * Keep synchronized with `android/app/build.gradle` (`versionName`, `versionCode`)
 * and iOS `CFBundleShortVersionString` / `CFBundleVersion`.
 */
export const APP_VERSION = '1.0.0';
export const APP_BUILD_NUMBER = 1;

export const getAppPlatform = (): 'android' | 'ios' =>
  Platform.OS === 'ios' ? 'ios' : 'android';
