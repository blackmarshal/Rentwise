import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import SplashScreen from '../screens/splash';
import LoginScreen from '../screens/login';
import RegistrationScreen from '../screens/register';
import OtpVerifyScreen from '../screens/otpVerify';
import AllSetScreen from '../screens/allSet';
import OnBoardingScreen from '../screens/onBoarding';
import MainTabsScreen from '../screens/mainTabs';
import SearchScreen from '../screens/search';
import ListingDetailScreen from '../screens/listingDetail';
import RoommateMatchingScreen from '../screens/roommates';
import NotificationsScreen from '../screens/notifications';
import BookVisitScreen from '../screens/bookVisit';
import PaymentScreen from '../screens/payment';
import PaymentProcessingScreen from '../screens/paymentProcessing';
import AgreementScreen from '../screens/agreement';
import BookingConfirmedScreen from '../screens/bookingConfirmed';
import ChatListScreen from '../screens/chatList';
import ChatRoomScreen from '../screens/chatRoom';
import SavedScreen from '../screens/saved';
import EditProfileScreen from '../screens/editProfile';
import SettingsScreen from '../screens/settings';
import LandlordDashboardScreen from '../screens/landlordDashboard';
import AddPropertyScreen from '../screens/addProperty';
import ManagePropertyScreen from '../screens/manageProperty';
import TenantManagementScreen from '../screens/tenantManagement';
import {
  EmptyStateScreen,
  MaintenanceScreen,
  NoInternetScreen,
} from '../screens/system';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <Stack.Navigator
      initialRouteName="splash"
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
    >
      <Stack.Screen name="splash" component={SplashScreen} />
      <Stack.Screen name="login" component={LoginScreen} />
      <Stack.Screen name="register" component={RegistrationScreen} />
      <Stack.Screen name="otpVerify" component={OtpVerifyScreen} />
      <Stack.Screen name="onboarding" component={OnBoardingScreen} />
      <Stack.Screen name="allSet" component={AllSetScreen} />

      <Stack.Screen name="mainTabs" component={MainTabsScreen} />
      <Stack.Screen name="dashboard" component={MainTabsScreen} />

      <Stack.Screen name="search" component={SearchScreen} />
      <Stack.Screen name="listingDetail" component={ListingDetailScreen} />
      <Stack.Screen name="roommateMatching" component={RoommateMatchingScreen} />
      <Stack.Screen name="notifications" component={NotificationsScreen} />

      <Stack.Screen name="bookVisit" component={BookVisitScreen} />
      <Stack.Screen name="payment" component={PaymentScreen} />
      <Stack.Screen name="paymentProcessing" component={PaymentProcessingScreen} />
      <Stack.Screen name="agreement" component={AgreementScreen} />
      <Stack.Screen name="bookingConfirmed" component={BookingConfirmedScreen} />

      <Stack.Screen name="chatList" component={ChatListScreen} />
      <Stack.Screen name="chatRoom" component={ChatRoomScreen} />
      <Stack.Screen name="saved" component={SavedScreen} />
      <Stack.Screen name="editProfile" component={EditProfileScreen} />
      <Stack.Screen name="settings" component={SettingsScreen} />

      <Stack.Screen name="landlordDashboard" component={LandlordDashboardScreen} />
      <Stack.Screen name="addProperty" component={AddPropertyScreen} />
      <Stack.Screen name="manageProperty" component={ManagePropertyScreen} />
      <Stack.Screen name="tenantManagement" component={TenantManagementScreen} />

      <Stack.Screen name="emptyState" component={EmptyStateScreen} />
      <Stack.Screen name="noInternet" component={NoInternetScreen} />
      <Stack.Screen name="maintenance" component={MaintenanceScreen} />
    </Stack.Navigator>
  );
};

export default AppNavigator;
