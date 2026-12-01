import React, { useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CurrentThemeProvider from '../../utils/CurrentThemeProvider';
import { ThemeColors } from '../../styles/colors';
import {
  AnimatedEntrance,
  BadgeTag,
  CustomButton,
  PropertyCard,
  ScreenContainer,
  SelectableChip,
  StateFeedbackView,
} from '../../components';
import * as savedController from './savedController';
import styles from './stylesheet';

const FOLDERS = ['All', 'Top 3', 'Budget Options'];

const SavedScreen = ({ navigation }: any) => {
  const currentTheme: ThemeColors = CurrentThemeProvider();
  const [state, setState] = useState(() => savedController.getSavedState());
  const [selectedFolder, setSelectedFolder] = useState('All');

  useEffect(() => {
    setState(savedController.getSavedState());
    return savedController.subscribeSavedState(setState);
  }, []);

  const { properties, savedIds, compareIds } = state;

  const savedProperties = properties.filter(p => {
    if (!savedIds.includes(p.id)) return false;
    if (selectedFolder === 'All') return true;
    return (p.savedFolder || 'Top 3') === selectedFolder;
  });

  const canGoBack = navigation?.canGoBack?.() ?? false;

  const goToTab = (tab: 'Home' | 'Compare') => {
    savedController.switchTab(tab);
    if (canGoBack) {
      navigation.goBack();
    }
  };

  if (savedIds.length === 0) {
    return (
      <ScreenContainer
        title="Saved"
        subtitle="Your curated shortlist"
        onBack={canGoBack ? () => navigation.goBack() : undefined}
      >
        <StateFeedbackView
          tone="primary"
          icon={<MaterialCommunityIcons name="heart-outline" size={36} color={currentTheme.white} />}
          title="No saved properties yet"
          description="Tap the heart icon on any listing to save it here and track price drops or room availability."
          primaryActionLabel="Discover listings"
          onPrimaryAction={() => goToTab('Home')}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      title="Saved"
      subtitle={`${savedIds.length} shortlisted homes`}
      onBack={canGoBack ? () => navigation.goBack() : undefined}
      scrollable
      footer={
        compareIds.length >= 2 ? (
          <CustomButton
            title={`Compare Selected (${compareIds.length})`}
            onPressFunction={() => goToTab('Compare')}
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
            onToggleSave={() => savedController.toggleSaved(property.id)}
            isCompared={compareIds.includes(property.id)}
            onToggleCompare={() => savedController.toggleCompare(property.id)}
            onPress={() => navigation.navigate('listingDetail', { propertyId: property.id })}
          />
        </AnimatedEntrance>
      ))}
    </ScreenContainer>
  );
};

export default SavedScreen;
