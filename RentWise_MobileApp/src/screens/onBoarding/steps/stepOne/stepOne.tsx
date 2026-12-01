import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';
import CurrentThemeProvider from '../../../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../../../styles/colors';
import { FontFamily } from '../../../../styles/fonts';
import { POPULAR_AREAS } from '../../../../data/mockData';
import { OnboardingPreferences } from '../../../../types';
import { BadgeTag, CustomInput, SelectableChip } from '../../../../components';

const RADIUS_OPTIONS = [1, 2, 5];

interface StepProps {
  preferences: OnboardingPreferences;
  onUpdatePreferences: (patch: Partial<OnboardingPreferences>) => void;
}

const StepOne: React.FC<StepProps> = ({ preferences, onUpdatePreferences }) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [query, setQuery] = useState(preferences.targetArea);

  const matches = POPULAR_AREAS.filter(area =>
    !query.trim() ||
    area.name.toLowerCase().includes(query.toLowerCase()) ||
    area.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <View>
      <Text style={[styles.title, { color: currentTheme.textPrimary }]}>Where are you looking?</Text>
      <Text style={[styles.subTitle, { color: currentTheme.textSecondary }]}>
        Search a society, IT park, metro station, or college to unlock hyperlocal matches.
      </Text>

      <View style={{ marginTop: 18 }}>
        <CustomInput
          inputType="Search"
          value={query}
          placeholder="e.g. Baner, Infosys BTP, Wakad Metro..."
          onChangeText={text => {
            setQuery(text);
            onUpdatePreferences({ targetArea: text });
          }}
        />
      </View>

      <Text style={[styles.sectionLabel, { color: currentTheme.textSecondary }]}>
        COMMUTE RADIUS
      </Text>
      <View style={styles.chipRow}>
        {RADIUS_OPTIONS.map(km => (
          <SelectableChip
            key={km}
            label={`Within ${km} km`}
            selected={preferences.commuteRadiusKm === km}
            onPress={() => onUpdatePreferences({ commuteRadiusKm: km })}
          />
        ))}
      </View>

      <Text style={[styles.sectionLabel, { color: currentTheme.textSecondary }]}>
        POPULAR LOCALITIES
      </Text>
      <View style={{ gap: 10 }}>
        {matches.map(area => {
          const selected = preferences.targetArea === area.name;
          return (
            <TouchableOpacity
              key={area.name}
              activeOpacity={0.85}
              onPress={() => {
                setQuery(area.name);
                onUpdatePreferences({ targetArea: area.name });
              }}
              style={[
                styles.areaCard,
                {
                  backgroundColor: selected ? currentTheme.primarySoft : currentTheme.background,
                  borderColor: selected ? currentTheme.primary : currentTheme.border,
                  borderWidth: selected ? 1.5 : 1,
                },
              ]}
            >
              <View style={[styles.pinBox, { backgroundColor: currentTheme.surface }]}>
                <SimpleLineIcons
                  name="location-pin"
                  size={18}
                  color={selected ? currentTheme.primary : currentTheme.textSecondary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.areaTitle, { color: currentTheme.textPrimary }]}>
                  {area.name}
                </Text>
                <Text style={[styles.areaSub, { color: currentTheme.textSecondary }]}>
                  {area.subtitle}
                </Text>
              </View>
              <BadgeTag
                label={`${area.listingsCount} homes`}
                tone={selected ? 'primary' : 'neutral'}
              />
            </TouchableOpacity>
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
  sectionLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    letterSpacing: 0.7,
    marginTop: 20,
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  areaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 16,
  },
  pinBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  areaTitle: {
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
  },
  areaSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    marginTop: 2,
  },
});

export default StepOne;
