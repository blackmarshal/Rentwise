import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../../styles/colors';
import { FontFamily } from '../../../styles/fonts';
import { OnboardingPreferences, RoomType } from '../../../types';
import { SectionCard, SelectableChip, formatINR } from '../../../components';

const BUDGET_PRESETS = [
  { label: '₹5,000 – ₹8,000', sub: 'Shared / Budget PG', min: 5000, max: 8000 },
  { label: '₹8,000 – ₹12,000', sub: 'Single PG / Co-living', min: 8000, max: 12000 },
  { label: '₹12,000 – ₹18,000', sub: 'Studio / Private 1BHK', min: 12000, max: 18000 },
  { label: '₹18,000+', sub: 'Premium 1BHK / 2BHK', min: 18000, max: 30000 },
];

const ROOM_CHOICES: { type: RoomType; desc: string; icon: string }[] = [
  { type: 'Single', desc: 'Private room', icon: 'bed-single-outline' },
  { type: 'PG', desc: 'Meals & WiFi', icon: 'home-city-outline' },
  { type: 'Shared', desc: 'Split rent', icon: 'account-group-outline' },
  { type: '1BHK', desc: 'Full unit', icon: 'door-open' },
];

interface StepProps {
  preferences: OnboardingPreferences;
  onUpdatePreferences: (patch: Partial<OnboardingPreferences>) => void;
}

const StepTwo: React.FC<StepProps> = ({ preferences, onUpdatePreferences }) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();

  const toggleRoomType = (type: RoomType) => {
    const exists = preferences.roomTypes.includes(type);
    const next = exists
      ? preferences.roomTypes.filter(r => r !== type)
      : [...preferences.roomTypes, type];
    onUpdatePreferences({ roomTypes: next.length ? next : [type] });
  };

  return (
    <View>
      <Text style={[styles.title, { color: currentTheme.textPrimary }]}>Budget & Room Type</Text>
      <Text style={[styles.subTitle, { color: currentTheme.textSecondary }]}>
        We factor in electricity, WiFi & maintenance so you never overpay.
      </Text>

      <SectionCard title="MONTHLY BUDGET" style={{ marginTop: 18 }}>
        <Text style={[styles.budgetValue, { color: currentTheme.primary }]}>
          {formatINR(preferences.budgetMin)} – {formatINR(preferences.budgetMax)} / mo
        </Text>
        <View style={styles.grid}>
          {BUDGET_PRESETS.map(preset => {
            const active =
              preferences.budgetMin === preset.min && preferences.budgetMax === preset.max;
            return (
              <SelectableChip
                key={preset.label}
                shape="tile"
                label={preset.label}
                subtitle={preset.sub}
                selected={active}
                style={{ width: '48%' }}
                onPress={() => onUpdatePreferences({ budgetMin: preset.min, budgetMax: preset.max })}
              />
            );
          })}
        </View>
      </SectionCard>

      <Text style={[styles.sectionLabel, { color: currentTheme.textSecondary }]}>
        ROOM PREFERENCE (MULTI-SELECT)
      </Text>
      <View style={styles.grid}>
        {ROOM_CHOICES.map(choice => {
          const active = preferences.roomTypes.includes(choice.type);
          return (
            <SelectableChip
              key={choice.type}
              shape="tile"
              label={choice.type}
              subtitle={choice.desc}
              selected={active}
              style={{ width: '48%' }}
              icon={
                <MaterialCommunityIcons
                  name={choice.icon}
                  size={20}
                  color={active ? currentTheme.primary : currentTheme.textSecondary}
                />
              }
              onPress={() => toggleRoomType(choice.type)}
            />
          );
        })}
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
  budgetValue: {
    fontFamily: FontFamily.extraBold,
    fontSize: 20,
    marginBottom: 14,
  },
  sectionLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    letterSpacing: 0.7,
    marginTop: 22,
    marginBottom: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'space-between',
  },
});

export default StepTwo;
