import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import { FontFamily } from '../../styles/fonts';
import { useAppState } from '../../context/AppStateContext';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomButton,
  PropertyCard,
  ScreenContainer,
  SelectableChip,
  StateFeedbackView,
} from '../../components';

const FOLDERS = ['All', 'Top 3', 'Budget Options'];

const SavedScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const {
    properties,
    savedIds,
    toggleSaved,
    compareIds,
    toggleCompare,
    setActiveTab,
  } = useAppState();
  const [selectedFolder, setSelectedFolder] = useState('All');

  const savedProperties = properties.filter(p => {
    if (!savedIds.includes(p.id)) return false;
    if (selectedFolder === 'All') return true;
    return (p.savedFolder || 'Top 3') === selectedFolder;
  });

  if (savedIds.length === 0) {
    return (
      <ScreenContainer title="Saved" subtitle="Your curated shortlist">
        <StateFeedbackView
          tone="primary"
          icon={<MaterialCommunityIcons name="heart-outline" size={36} color={currentTheme.white} />}
          title="No saved properties yet"
          description="Tap the heart icon on any listing to save it here and track price drops or room availability."
          primaryActionLabel="Discover listings"
          onPrimaryAction={() => setActiveTab('Home')}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      title="Saved"
      subtitle={`${savedIds.length} shortlisted homes`}
      scrollable
      footer={
        compareIds.length >= 2 ? (
          <CustomButton
            title={`Compare Selected (${compareIds.length})`}
            onPressFunction={() => setActiveTab('Compare')}
            icon={<MaterialCommunityIcons name="scale-balance" size={18} color={currentTheme.white} />}
          />
        ) : undefined
      }
    >
      <AnimatedEntrance index={0}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.folderRow}
        >
          {FOLDERS.map(folder => (
            <SelectableChip
              key={folder}
              label={folder}
              selected={selectedFolder === folder}
              onPress={() => setSelectedFolder(folder)}
            />
          ))}
        </ScrollView>
      </AnimatedEntrance>

      <AnimatedEntrance index={1} style={styles.alertBox}>
        <BadgeTag label="Smart Alerts Active" tone="success" />
        <Text style={[styles.alertText, { color: currentTheme.textSecondary }]}>
          1 saved listing had a ₹600/mo price drop recently.
        </Text>
      </AnimatedEntrance>

      {savedProperties.map((property, index) => (
        <AnimatedEntrance key={property.id} index={index + 2}>
          <PropertyCard
            property={property}
            isSaved
            onToggleSave={() => toggleSaved(property.id)}
            isCompared={compareIds.includes(property.id)}
            onToggleCompare={() => toggleCompare(property.id)}
            onPress={() => navigation.navigate('listingDetail', { propertyId: property.id })}
          />
        </AnimatedEntrance>
      ))}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  folderRow: {
    gap: 8,
    paddingBottom: 14,
  },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
    flexWrap: 'wrap',
  },
  alertText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
  },
});

export default SavedScreen;
