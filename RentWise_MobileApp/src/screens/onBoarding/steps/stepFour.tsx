import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../../styles/colors';
import { FontFamily } from '../../../styles/fonts';
import { OnboardingPreferences } from '../../../types';
import { BadgeTag, CustomToggle, SectionCard } from '../../../components';

interface StepProps {
  preferences: OnboardingPreferences;
  onUpdatePreferences: (patch: Partial<OnboardingPreferences>) => void;
}

const StepFour: React.FC<StepProps> = ({ preferences, onUpdatePreferences }) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();

  return (
    <View>
      <Text style={[styles.title, { color: currentTheme.textPrimary }]}>Smart Permissions</Text>
      <Text style={[styles.subTitle, { color: currentTheme.textSecondary }]}>
        Grant access only to what powers hyperlocal search and instant price drop alerts.
      </Text>

      <View style={{ gap: 14, marginTop: 20 }}>
        <SectionCard>
          <View style={styles.permRow}>
            <View style={[styles.iconBox, { backgroundColor: currentTheme.primarySoft }]}>
              <MaterialCommunityIcons name="map-marker-radius" size={24} color={currentTheme.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.titleLine}>
                <Text style={[styles.permTitle, { color: currentTheme.textPrimary }]}>
                  Precise Location
                </Text>
                <BadgeTag label="Recommended" tone="primary" />
              </View>
              <Text style={[styles.permDesc, { color: currentTheme.textSecondary }]}>
                Shows walking/auto commute time to your office or campus within 1km.
              </Text>
            </View>
            <CustomToggle
              value={preferences.locationPermission}
              onValueChange={val => onUpdatePreferences({ locationPermission: val })}
            />
          </View>
        </SectionCard>

        <SectionCard>
          <View style={styles.permRow}>
            <View style={[styles.iconBox, { backgroundColor: currentTheme.successSoft }]}>
              <MaterialCommunityIcons name="bell-ring-outline" size={24} color={currentTheme.success} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.titleLine}>
                <Text style={[styles.permTitle, { color: currentTheme.textPrimary }]}>
                  Smart Alerts
                </Text>
                <BadgeTag label="Price Drops" tone="success" />
              </View>
              <Text style={[styles.permDesc, { color: currentTheme.textSecondary }]}>
                Instant alerts when saved PGs drop rent or a verified room opens up.
              </Text>
            </View>
            <CustomToggle
              value={preferences.notificationPermission}
              onValueChange={val => onUpdatePreferences({ notificationPermission: val })}
            />
          </View>
        </SectionCard>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  title: {
    fontFamily: FontFamily.bold,
    fontSize: 26,
  },
  subTitle: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  permRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  permTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
  },
  permDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
});

export default StepFour;
