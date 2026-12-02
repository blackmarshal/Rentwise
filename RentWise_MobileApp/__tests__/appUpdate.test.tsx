import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Text } from 'react-native';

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

jest.mock('../src/navigations/navigationRef', () => ({
  resetToLoginIfAuthenticatedRoute: jest.fn(),
  resetRootNavigation: jest.fn(),
  navigationRef: { isReady: () => true },
}));

jest.mock('react-native-vector-icons/Feather', () => 'Feather');
jest.mock('react-native-vector-icons/MaterialCommunityIcons', () => 'MaterialCommunityIcons');

const mockCheckUpdate = jest.fn();

jest.mock('../src/networking/apiClient', () => ({
  ACCESS_TOKEN_KEY: 'access_token',
  REFRESH_TOKEN_KEY: 'refresh_token',
  saveAuthTokens: jest.fn(),
  clearAuthTokens: jest.fn(),
  getStoredToken: jest.fn(() => Promise.resolve(null)),
  subscribeUnauthorized: jest.fn(() => jest.fn()),
  authApi: { me: jest.fn(), health: jest.fn() },
  propertyApi: { list: jest.fn() },
  bookmarkApi: { list: jest.fn() },
  roommateApi: { list: jest.fn() },
  notificationApi: { list: jest.fn() },
  chatApi: { list: jest.fn() },
  bookingApi: { list: jest.fn() },
  tenantApi: { list: jest.fn() },
  appConfigApi: {
    checkUpdate: (params: any) => mockCheckUpdate(params),
  },
}));

import { getAppStateSnapshot, patchAppState } from '../src/services/appStorage';
import {
  UPDATE_DISMISSAL_STORAGE_KEY,
  checkForAppUpdate,
  dismissOptionalUpdate,
  resetAppUpdateCheckThrottleForTests,
} from '../src/services/appUpdateService';
import { AppUpdateModal } from '../src/components/AppUpdateModal';
import { AppUpdateConfig } from '../src/types';
import { ThemeContext } from '../src/utils/ThemeContext';
import { lightTheme } from '../src/styles/colors';

const makeConfig = (overrides: Partial<AppUpdateConfig> = {}): AppUpdateConfig => ({
  id: 'app-config-android',
  platform: 'android',
  isActive: true,
  currentVersion: '1.0.0',
  currentBuildNumber: 1,
  latestVersion: '1.2.0',
  latestBuildNumber: 3,
  minSupportedVersion: '1.0.0',
  minSupportedBuildNumber: 1,
  updateAvailable: true,
  forceUpdate: false,
  title: 'New Update Available',
  message: 'Update RentWise for faster search and smoother bookings.',
  releaseNotes: ['Faster listing search', 'Improved chat notifications'],
  updateUrl: 'https://play.google.com/store/apps/details?id=com.rentwise_mobileapp',
  updateButtonLabel: 'Update Now',
  laterButtonLabel: 'Later',
  remindIntervalHours: 24,
  ...overrides,
});

describe('App Update & Force Update Flow', () => {
  beforeEach(() => {
    mockStorage.clear();
    mockCheckUpdate.mockReset();
    resetAppUpdateCheckThrottleForTests();
    patchAppState({ appUpdate: null, isUpdateModalVisible: false }, false);
  });

  it('shows optional update popup and snoozes it after dismissOptionalUpdate()', async () => {
    const optionalCfg = makeConfig({ forceUpdate: false });
    mockCheckUpdate.mockResolvedValue(optionalCfg);

    const res = await checkForAppUpdate({ forceNetwork: true });
    expect(res?.updateAvailable).toBe(true);
    expect(getAppStateSnapshot().isUpdateModalVisible).toBe(true);

    await dismissOptionalUpdate();
    expect(getAppStateSnapshot().isUpdateModalVisible).toBe(false);
    expect(mockStorage.get(UPDATE_DISMISSAL_STORAGE_KEY)).toBeDefined();

    // Subsequent auto check within remindIntervalHours stays snoozed
    const res2 = await checkForAppUpdate({ forceNetwork: true });
    expect(res2?.latestVersion).toBe('1.2.0');
    expect(getAppStateSnapshot().isUpdateModalVisible).toBe(false);

    // Manual check (ignoreDismissal) re-opens the popup
    await checkForAppUpdate({ forceNetwork: true, ignoreDismissal: true });
    expect(getAppStateSnapshot().isUpdateModalVisible).toBe(true);
  });

  it('never snoozes or dismisses a force update', async () => {
    const optionalCfg = makeConfig({ forceUpdate: false });
    mockCheckUpdate.mockResolvedValue(optionalCfg);
    await checkForAppUpdate({ forceNetwork: true });
    await dismissOptionalUpdate();

    const forceCfg = makeConfig({ forceUpdate: true, title: 'Update Required' });
    mockCheckUpdate.mockResolvedValue(forceCfg);

    await checkForAppUpdate({ forceNetwork: true });
    expect(getAppStateSnapshot().isUpdateModalVisible).toBe(true);

    // Calling dismissOptionalUpdate must not close a force update
    await dismissOptionalUpdate();
    expect(getAppStateSnapshot().isUpdateModalVisible).toBe(true);
  });

  it('renders optional update buttons and hides Later button on force update', async () => {
    jest.useFakeTimers();
    const onLater = jest.fn();
    const onUpdateNow = jest.fn(() => true);
    let optionalTree: ReactTestRenderer.ReactTestRenderer | undefined;
    let forceTree: ReactTestRenderer.ReactTestRenderer | undefined;

    try {
      await ReactTestRenderer.act(() => {
        optionalTree = ReactTestRenderer.create(
          <ThemeContext.Provider value={{ currentTheme: lightTheme, setCurrentTheme: jest.fn() }}>
            <AppUpdateModal
              visible
              config={makeConfig({ forceUpdate: false })}
              onUpdateNow={onUpdateNow}
              onLater={onLater}
            />
          </ThemeContext.Provider>
        );
      });
      const optionalTexts = optionalTree!.root
        .findAllByType(Text)
        .map(node => node.props.children)
        .flat()
        .join(' ');
      expect(optionalTexts).toContain('Update Now');
      expect(optionalTexts).toContain('Later');
      expect(optionalTexts).toContain('Faster listing search');

      await ReactTestRenderer.act(() => {
        forceTree = ReactTestRenderer.create(
          <ThemeContext.Provider value={{ currentTheme: lightTheme, setCurrentTheme: jest.fn() }}>
            <AppUpdateModal
              visible
              config={makeConfig({ forceUpdate: true, title: 'Update Required' })}
              onUpdateNow={onUpdateNow}
              onLater={onLater}
            />
          </ThemeContext.Provider>
        );
      });
      const forceTexts = forceTree!.root
        .findAllByType(Text)
        .map(node => node.props.children)
        .flat()
        .join(' ');
      expect(forceTexts).toContain('Update Now');
      expect(forceTexts).toContain('REQUIRED UPDATE');
      expect(forceTexts).not.toContain('Later');
    } finally {
      await ReactTestRenderer.act(() => {
        optionalTree?.unmount();
        forceTree?.unmount();
      });
      jest.useRealTimers();
    }
  }, 15000);
});
