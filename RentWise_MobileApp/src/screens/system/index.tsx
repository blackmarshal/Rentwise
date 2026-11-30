import React from 'react';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { useAppState } from '../../context/AppStateContext';
import { ScreenContainer, StateFeedbackView } from '../../components';

export const EmptyStateScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { resetFilters, setSearchQuery } = useAppState();

  return (
    <ScreenContainer title="No Results" onBack={() => navigation.goBack()} surfaceBackground>
      <StateFeedbackView
        tone="warning"
        icon={<Feather name="search" size={34} color={currentTheme.white} />}
        title="No verified listings here yet"
        description="Try broadening your budget or radius filter, or save this search so Smart Alerts ping you when a verified match drops."
        primaryActionLabel="Reset Filters & Browse"
        onPrimaryAction={() => {
          resetFilters();
          setSearchQuery('');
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

  return (
    <ScreenContainer title="Connection Lost" onBack={() => navigation.goBack()} surfaceBackground>
      <StateFeedbackView
        tone="error"
        icon={<Feather name="wifi-off" size={34} color={currentTheme.white} />}
        title="You're offline"
        description="We couldn't reach RentWise servers. You can retry now or browse your previously cached saved properties."
        primaryActionLabel="Retry Connection"
        onPrimaryAction={() => navigation.goBack()}
        secondaryActionLabel="View Cached Saved Homes"
        onSecondaryAction={() => navigation.goBack()}
      />
    </ScreenContainer>
  );
};

export const MaintenanceScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();

  return (
    <ScreenContainer title="System Status" onBack={() => navigation.goBack()} surfaceBackground>
      <StateFeedbackView
        tone="primary"
        icon={<MaterialCommunityIcons name="wrench-clock" size={34} color={currentTheme.white} />}
        title="Scheduled Maintenance"
        description="We're upgrading Rent Score & payment infrastructure to keep your rentals fast and reliable. Back in ~15 minutes."
        primaryActionLabel="Check Again"
        onPrimaryAction={() => navigation.goBack()}
      />
    </ScreenContainer>
  );
};
