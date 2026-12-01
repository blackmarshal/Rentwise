import React, { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { ScreenContainer, StateFeedbackView } from '../../components';
import * as systemController from './systemController';
import styles from './stylesheet';

export const EmptyStateScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();

  return (
    <ScreenContainer title="No Results" onBack={() => navigation.goBack()} surfaceBackground>
      <StateFeedbackView
        tone="warning"
        icon={<Feather name="search" size={34} color={currentTheme.white} />}
        title="No verified listings here yet"
        description="Try broadening your budget or radius filter, or save this search so Smart Alerts ping you when a verified match drops."
        primaryActionLabel="Reset Filters & Browse"
        onPrimaryAction={() => {
          systemController.resetSearchAndFilters();
          navigation.goBack();
        }}
        secondaryActionLabel="Save Search Alert"
        onSecondaryAction={() => navigation.navigate('notifications')}
      />
    </ScreenContainer>
  );
};

export const NoInternetScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [retrying, setRetrying] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const handleRetry = async () => {
    setRetrying(true);
    setStatusNote(null);
    try {
      const ok = await systemController.retryConnection();
      if (ok) {
        navigation.goBack();
      } else {
        setStatusNote('Server still unreachable. Check Wi-Fi/backend and try again.');
      }
    } finally {
      setRetrying(false);
    }
  };

  return (
    <ScreenContainer
      title="Connection Lost"
      onBack={() => navigation.goBack()}
      surfaceBackground
      hideNetworkBanner
    >
      <StateFeedbackView
        tone="error"
        icon={<Feather name="wifi-off" size={34} color={currentTheme.white} />}
        title="You're offline"
        description="We couldn't reach RentWise servers. You can retry now or browse your previously cached saved properties."
        primaryActionLabel={retrying ? 'Checking Connection...' : 'Retry Connection'}
        onPrimaryAction={handleRetry}
        secondaryActionLabel="View Cached Saved Homes"
        onSecondaryAction={() => {
          navigation.navigate('saved');
        }}
      >
        {retrying ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="small" color={currentTheme.primary} />
          </View>
        ) : null}
        {statusNote ? (
          <Text style={[styles.statusErrorText, { color: currentTheme.error }]}>
            {statusNote}
          </Text>
        ) : null}
      </StateFeedbackView>
    </ScreenContainer>
  );
};

export const MaintenanceScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [checking, setChecking] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const handleCheck = async () => {
    setChecking(true);
    setStatusNote(null);
    try {
      await systemController.checkServerHealthAndSync();
      navigation.goBack();
    } catch (err: any) {
      setStatusNote(err?.message || 'Maintenance still in progress. Please check again shortly.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <ScreenContainer
      title="System Status"
      onBack={() => navigation.goBack()}
      surfaceBackground
      hideNetworkBanner
    >
      <StateFeedbackView
        tone="primary"
        icon={<MaterialCommunityIcons name="wrench-clock" size={34} color={currentTheme.white} />}
        title="Scheduled Maintenance"
        description="We're upgrading Rent Score & payment infrastructure to keep your rentals fast and reliable. Back in ~15 minutes."
        primaryActionLabel={checking ? 'Checking Status...' : 'Check Again'}
        onPrimaryAction={handleCheck}
      >
        {checking ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="small" color={currentTheme.primary} />
          </View>
        ) : null}
        {statusNote ? (
          <Text style={[styles.statusNoteText, { color: currentTheme.textSecondary }]}>
            {statusNote}
          </Text>
        ) : null}
      </StateFeedbackView>
    </ScreenContainer>
  );
};
