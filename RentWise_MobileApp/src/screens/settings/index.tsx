import React, { useContext, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeContext } from '../../utils/ThemeContext';
import * as Colors from '../../styles/colors';
import { ThemeColors } from '../../styles/colors';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomButton,
  CustomInput,
  CustomModalDialog,
  CustomToggle,
  ScreenContainer,
  SectionCard,
  SelectableChip,
} from '../../components';
import * as settingsController from './settingsController';
import styles from './stylesheet';

const SettingsScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { setCurrentTheme } = useContext(ThemeContext);
  const [state, setState] = useState(() => settingsController.getSettingsState());
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [serverInput, setServerInput] = useState(settingsController.getActiveServerUrl());
  const [testingConn, setTestingConn] = useState(false);
  const [connFeedback, setConnFeedback] = useState<string | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateFeedback, setUpdateFeedback] = useState<string | null>(null);
  const installedVersion = settingsController.getInstalledAppVersion();

  useEffect(() => {
    setState(settingsController.getSettingsState());
    return settingsController.subscribeSettingsState(setState);
  }, []);

  const { user, networkStatus, appUpdate } = state;

  const toggleDarkMode = (enabled: boolean) => {
    setCurrentTheme(enabled ? Colors.darkTheme : Colors.lightTheme);
  };

  const handleTestServer = async () => {
    setTestingConn(true);
    setConnFeedback(null);
    try {
      const normalized = await settingsController.testAndSaveServerUrl(serverInput);
      setServerInput(normalized);
      setConnFeedback(`Server reachable at ${normalized}`);
    } catch (err: any) {
      setConnFeedback(
        err?.message || `Could not reach backend at ${serverInput}. Check server & URL.`
      );
    } finally {
      setTestingConn(false);
    }
  };

  const handleCheckForUpdates = async () => {
    setCheckingUpdate(true);
    setUpdateFeedback(null);
    try {
      const result = await settingsController.checkUpdatesManually();
      if (!result) {
        setUpdateFeedback('Unable to check for updates right now. Check your connection.');
      } else if (result.updateAvailable) {
        setUpdateFeedback(
          `Update v${result.latestVersion} is available${result.forceUpdate ? ' (required)' : ''}.`
        );
      } else {
        setUpdateFeedback(`You're up to date on v${installedVersion.version}.`);
      }
    } finally {
      setCheckingUpdate(false);
    }
  };

  return (
    <ScreenContainer
      title="Settings"
      subtitle="Preferences, theme, privacy & account"
      onBack={() => navigation.goBack()}
      scrollable
      keyboardAware
    >
      <AnimatedEntrance index={0}>
        <SectionCard title="APPEARANCE & LANGUAGE">
          <View style={[styles.row, { borderBottomColor: currentTheme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: currentTheme.textPrimary }]}>Dark Mode</Text>
              <Text style={[styles.sub, { color: currentTheme.textSecondary }]}>
                Toggle between light & deep-navy dark palette
              </Text>
            </View>
            <CustomToggle value={currentTheme.dark} onValueChange={toggleDarkMode} />
          </View>

          <View style={[styles.row, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: currentTheme.textPrimary }]}>App Language</Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {(['English', 'Hindi'] as const).map(lang => (
                <SelectableChip
                  key={lang}
                  label={lang}
                  selected={user.language === lang}
                  onPress={() => settingsController.updateUser({ language: lang })}
                />
              ))}
            </View>
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={{ marginTop: 14 }}>
        <SectionCard title="SMART NOTIFICATIONS">
          {[
            { key: 'priceDrops', label: 'Price Drop Alerts' },
            { key: 'newListings', label: 'New Matching Listings' },
            { key: 'bookings', label: 'Booking & Visit Updates' },
            { key: 'messages', label: 'Chat Messages' },
          ].map((item, idx, arr) => (
            <View
              key={item.key}
              style={[
                styles.row,
                { borderBottomColor: currentTheme.border },
                idx === arr.length - 1 && { borderBottomWidth: 0, paddingBottom: 0 },
              ]}
            >
              <Text style={[styles.title, { color: currentTheme.textPrimary }]}>{item.label}</Text>
              <CustomToggle
                value={(user.notificationsEnabled as any)[item.key]}
                onValueChange={val =>
                  settingsController.updateUser({
                    notificationsEnabled: { ...user.notificationsEnabled, [item.key]: val },
                  })
                }
              />
            </View>
          ))}
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={{ marginTop: 14 }}>
        <SectionCard title="MODE & PRIVACY">
          <View style={[styles.row, { borderBottomColor: currentTheme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: currentTheme.textPrimary }]}>
                Switch to Landlord Mode
              </Text>
              <Text style={[styles.sub, { color: currentTheme.textSecondary }]}>
                Access portfolio stats, add properties & track tenants
              </Text>
            </View>
            <CustomToggle
              value={user.landlordMode}
              onValueChange={val => {
                settingsController.updateUser({ landlordMode: val });
                if (val) navigation.navigate('landlordDashboard');
              }}
            />
          </View>

          <View style={[styles.row, { borderBottomWidth: 0, paddingBottom: 0 }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: currentTheme.textPrimary }]}>
                Show Roommate Profile
              </Text>
              <Text style={[styles.sub, { color: currentTheme.textSecondary }]}>
                Appear in compatible flatmate search
              </Text>
            </View>
            <CustomToggle
              value={user.roommateVisible}
              onValueChange={val => settingsController.updateUser({ roommateVisible: val })}
            />
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={3} style={{ marginTop: 14 }}>
        <SectionCard
          title="BACKEND & NETWORK"
          rightLabel={networkStatus.toUpperCase()}
        >
          <View style={{ marginBottom: 8 }}>
            <BadgeTag
              label={
                networkStatus === 'online'
                  ? 'Device Online (NetInfo)'
                  : 'Device Offline (NetInfo)'
              }
              tone={networkStatus === 'online' ? 'success' : 'error'}
            />
          </View>
          <CustomInput
            inputType="Text"
            labelText="Backend Server URL (Emulator or LAN IP)"
            placeholder="http://10.0.2.2:5000"
            value={serverInput}
            onChangeText={setServerInput}
            autoCapitalize="none"
          />
          {connFeedback ? (
            <Text style={[styles.connFeedback, { color: currentTheme.textSecondary }]}>
              {connFeedback}
            </Text>
          ) : null}
          <View style={{ marginTop: 10 }}>
            <CustomButton
              title="Save & Test Connection"
              variant="outline"
              size="sm"
              isLoading={testingConn}
              onPressFunction={handleTestServer}
            />
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={4} style={{ marginTop: 14 }}>
        <SectionCard title="SYSTEM STATES & EDGE PREVIEWS">
          <View style={styles.systemLinks}>
            {[
              { label: 'Empty Search State', route: 'emptyState' },
              { label: 'No Internet State', route: 'noInternet' },
              { label: 'Maintenance Mode', route: 'maintenance' },
            ].map((item, idx, arr) => (
              <TouchableOpacity
                key={item.route}
                onPress={() => navigation.navigate(item.route)}
                style={[
                  styles.linkRow,
                  { borderBottomColor: currentTheme.border },
                  idx === arr.length - 1 && { borderBottomWidth: 0 },
                ]}
              >
                <Text style={[styles.title, { color: currentTheme.textPrimary }]}>{item.label}</Text>
                <Feather name="chevron-right" size={18} color={currentTheme.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={5} style={{ marginTop: 14 }}>
        <SectionCard
          title="APP VERSION & UPDATES"
          rightLabel={`v${installedVersion.version} (${installedVersion.buildNumber})`}
        >
          <View style={{ marginBottom: 10 }}>
            <BadgeTag
              label={
                appUpdate?.updateAvailable
                  ? `Update Available: v${appUpdate.latestVersion}`
                  : `Installed: v${installedVersion.version}`
              }
              tone={appUpdate?.updateAvailable ? 'warning' : 'success'}
            />
          </View>
          {updateFeedback ? (
            <Text style={[styles.connFeedback, { color: currentTheme.textSecondary, marginBottom: 10 }]}>
              {updateFeedback}
            </Text>
          ) : null}
          <CustomButton
            title="Check for Updates"
            variant="outline"
            size="sm"
            isLoading={checkingUpdate}
            onPressFunction={handleCheckForUpdates}
            icon={<Feather name="refresh-cw" size={14} color={currentTheme.primary} />}
          />
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={6} style={{ marginTop: 18 }}>
        <CustomButton
          title="Sign Out"
          variant="danger"
          onPressFunction={() => setLogoutVisible(true)}
          icon={<MaterialCommunityIcons name="logout" size={18} color={currentTheme.white} />}
        />
      </AnimatedEntrance>

      <CustomModalDialog
        visible={logoutVisible}
        onClose={() => setLogoutVisible(false)}
        onConfirm={async () => {
          setLogoutVisible(false);
          await settingsController.signOut();
          navigation.reset({ index: 0, routes: [{ name: 'login' }] });
        }}
        title="Sign out of RentWise?"
        message="You'll need to verify your mobile number via OTP to access your saved homes and bookings again."
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        danger
        icon={<MaterialCommunityIcons name="logout" size={26} color={currentTheme.error} />}
      />
    </ScreenContainer>
  );
};

export default SettingsScreen;
