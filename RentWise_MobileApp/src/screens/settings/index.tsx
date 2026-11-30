import React, { useContext, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeContext } from '../../utils/ThemeContext';
import * as Colors from '../../styles/colors';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  CustomButton,
  CustomModalDialog,
  CustomToggle,
  ScreenContainer,
  SectionCard,
  SelectableChip,
} from '../../components';

const SettingsScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { setCurrentTheme } = useContext(ThemeContext);
  const { user, updateUser } = useAppState();
  const [logoutVisible, setLogoutVisible] = useState(false);

  const toggleDarkMode = (enabled: boolean) => {
    setCurrentTheme(enabled ? Colors.darkTheme : Colors.lightTheme);
  };

  return (
    <ScreenContainer
      title="Settings"
      subtitle="Preferences, theme, privacy & account"
      onBack={() => navigation.goBack()}
      scrollable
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
                  onPress={() => updateUser({ language: lang })}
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
                  updateUser({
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
                updateUser({ landlordMode: val });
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
              onValueChange={val => updateUser({ roommateVisible: val })}
            />
          </View>
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={3} style={{ marginTop: 14 }}>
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

      <AnimatedEntrance index={4} style={{ marginTop: 18 }}>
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
        onConfirm={() => {
          setLogoutVisible(false);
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

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  title: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
  },
  sub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
  systemLinks: {},
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
});

export default SettingsScreen;
