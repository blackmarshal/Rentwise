import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  AnimatedProgressBar,
  CustomButton,
  CustomInput,
  ScreenContainer,
  SectionCard,
  SelectableChip,
} from '../../components';

const EditProfileScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const { user, updateUser, preferences, updatePreferences } = useAppState();

  const [name, setName] = useState(user.name);
  const [city, setCity] = useState(user.city);
  const [profession, setProfession] = useState(user.profession);
  const [bio, setBio] = useState(user.bio);

  const filledFields = [name, city, profession, bio].filter(v => v.trim().length > 0).length;
  const completeness = (filledFields + 2) / 6;

  const handleSave = () => {
    if (!name.trim()) return;
    updateUser({
      name: name.trim(),
      city: city.trim() || user.city,
      profession: profession.trim() || user.profession,
      bio: bio.trim(),
    });
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.replace('mainTabs');
    }
  };

  return (
    <ScreenContainer
      title="Edit Profile"
      subtitle="Improve landlord trust & roommate matches"
      onBack={() =>
        navigation.canGoBack() ? navigation.goBack() : navigation.replace('mainTabs')
      }
      scrollable
      keyboardAware
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <CustomButton
              title="Cancel"
              variant="outline"
              onPressFunction={() =>
                navigation.canGoBack() ? navigation.goBack() : navigation.replace('mainTabs')
              }
            />
          </View>
          <View style={{ flex: 1 }}>
            <CustomButton
              title="Save Changes"
              disabled={!name.trim()}
              onPressFunction={handleSave}
            />
          </View>
        </View>
      }
    >
      <AnimatedEntrance index={0}>
        <SectionCard title="PROFILE COMPLETENESS" rightLabel={`${Math.round(completeness * 100)}%`}>
          <AnimatedProgressBar progress={completeness} height={8} />
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={{ marginTop: 14 }}>
        <SectionCard title="PERSONAL DETAILS">
          <CustomInput inputType="Text" labelText="Full name" value={name} onChangeText={setName} />
          <CustomInput inputType="Text" labelText="Current city" value={city} onChangeText={setCity} />
          <CustomInput
            inputType="Text"
            labelText="Profession / Student status"
            value={profession}
            onChangeText={setProfession}
          />
          <CustomInput
            inputType="Textarea"
            labelText="Bio for roommate matching"
            value={bio}
            onChangeText={setBio}
            numberOfLines={3}
          />
        </SectionCard>
      </AnimatedEntrance>

      <AnimatedEntrance index={2} style={{ marginTop: 14 }}>
        <SectionCard title="LIFESTYLE TAGS (LIVE MATCHING)">
          <Text style={[styles.label, { color: currentTheme.textSecondary }]}>Sleep schedule</Text>
          <View style={styles.chipRow}>
            {(['Night Owl', 'Early Riser', 'Flexible'] as const).map(opt => (
              <SelectableChip
                key={opt}
                label={opt}
                selected={preferences.sleepSchedule === opt}
                onPress={() => updatePreferences({ sleepSchedule: opt })}
              />
            ))}
          </View>

          <Text style={[styles.label, { color: currentTheme.textSecondary }]}>Food preference</Text>
          <View style={styles.chipRow}>
            {(['Veg', 'Non-Veg', 'Vegan'] as const).map(opt => (
              <SelectableChip
                key={opt}
                label={opt}
                selected={preferences.diet === opt}
                onPress={() => updatePreferences({ diet: opt })}
              />
            ))}
          </View>

          <Text style={[styles.label, { color: currentTheme.textSecondary }]}>Work mode</Text>
          <View style={styles.chipRow}>
            {(['Hybrid', 'WFH', 'Office'] as const).map(opt => (
              <SelectableChip
                key={opt}
                label={opt}
                selected={preferences.workMode === opt}
                onPress={() => updatePreferences({ workMode: opt })}
              />
            ))}
          </View>
        </SectionCard>
      </AnimatedEntrance>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    marginTop: 12,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});

export default EditProfileScreen;
