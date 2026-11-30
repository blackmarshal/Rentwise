import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CurrentThemeProvider from '../../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../../styles/colors';
import { FontFamily } from '../../../styles/fonts';
import { useAppState } from '../../../context/AppStateContext';
import { SelectableChip } from '../../../components';

const StepThree = () => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { preferences, updatePreferences } = useAppState();

  return (
    <View>
      <Text style={[styles.title, { color: currentTheme.textPrimary }]}>Lifestyle Preferences</Text>
      <Text style={[styles.subTitle, { color: currentTheme.textSecondary }]}>
        Used to compute 85%+ compatible roommate matches and peaceful co-living options.
      </Text>

      <Text style={[styles.groupTitle, { color: currentTheme.textPrimary }]}>Sleep Schedule</Text>
      <View style={styles.row}>
        {(['Night Owl', 'Early Riser', 'Flexible'] as const).map(opt => (
          <SelectableChip
            key={opt}
            label={opt}
            selected={preferences.sleepSchedule === opt}
            onPress={() => updatePreferences({ sleepSchedule: opt })}
          />
        ))}
      </View>

      <Text style={[styles.groupTitle, { color: currentTheme.textPrimary }]}>Dietary Choice</Text>
      <View style={styles.row}>
        {(['Veg', 'Non-Veg', 'Vegan'] as const).map(opt => (
          <SelectableChip
            key={opt}
            label={opt}
            selected={preferences.diet === opt}
            onPress={() => updatePreferences({ diet: opt })}
          />
        ))}
      </View>

      <Text style={[styles.groupTitle, { color: currentTheme.textPrimary }]}>Work Mode</Text>
      <View style={styles.row}>
        {(['Hybrid', 'WFH', 'Office'] as const).map(opt => (
          <SelectableChip
            key={opt}
            label={opt}
            selected={preferences.workMode === opt}
            onPress={() => updatePreferences({ workMode: opt })}
          />
        ))}
      </View>

      <Text style={[styles.groupTitle, { color: currentTheme.textPrimary }]}>Cleanliness Habits</Text>
      <View style={styles.row}>
        {(['Very Neat', 'Moderate', 'Relaxed'] as const).map(opt => (
          <SelectableChip
            key={opt}
            label={opt}
            selected={preferences.cleanliness === opt}
            onPress={() => updatePreferences({ cleanliness: opt })}
          />
        ))}
      </View>

      <Text style={[styles.groupTitle, { color: currentTheme.textPrimary }]}>Social Style</Text>
      <View style={styles.row}>
        {(['Quiet', 'Balanced', 'Social'] as const).map(opt => (
          <SelectableChip
            key={opt}
            label={opt}
            selected={preferences.socialStyle === opt}
            onPress={() => updatePreferences({ socialStyle: opt })}
          />
        ))}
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
  groupTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    marginTop: 20,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});

export default StepThree;
